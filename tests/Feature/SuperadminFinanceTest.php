<?php

namespace Tests\Feature;

use App\Models\FinanceEntry;
use App\Models\ModelOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SuperadminFinanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_record_income_and_expense_and_view_unified_cashflow(): void
    {
        $admin = User::factory()->create(['role' => 'superadmin']);
        $buyer = User::factory()->create(['role' => 'user']);

        // Paid order should automatically appear as incoming cashflow
        ModelOrder::create([
            'user_id' => $buyer->id,
            'model_slug' => 'tactical-hoodie',
            'model_title' => 'Tactical Hoodie',
            'order_code' => 'INV-20261230-FIN00001',
            'payment_method' => 'qris',
            'amount' => 100000,
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        // Record manual income
        $this->actingAs($admin)
            ->post(route('superadmin.finance.store'), [
                'type' => 'income',
                'category' => 'Custom Order 3D',
                'title' => 'Custom Model Karakter',
                'amount' => 250000,
                'entry_date' => now()->format('Y-m-d'),
                'notes' => 'DP klien studio',
            ])
            ->assertRedirect('/superadmin#finance');

        // Record manual expense
        $this->actingAs($admin)
            ->post(route('superadmin.finance.store'), [
                'type' => 'expense',
                'category' => 'Hosting & Server',
                'title' => 'Perpanjangan Hosting Rumahweb',
                'amount' => 120000,
                'entry_date' => now()->format('Y-m-d'),
                'notes' => 'Paket Medium bulanan',
            ])
            ->assertRedirect('/superadmin#finance');

        $this->assertDatabaseCount('finance_entries', 2);

        // Verify unified summary in Superadmin Dashboard props:
        // Total income = 100.000 (order) + 250.000 (manual) = 350.000
        // Total expense = 120.000 (manual)
        // Net balance = 230.000
        $this->actingAs($admin)
            ->get(route('superadmin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Admin/Dashboard')
                ->where('financeData.summary.totalIncome', 350000)
                ->where('financeData.summary.autoIncome', 100000)
                ->where('financeData.summary.manualIncome', 250000)
                ->where('financeData.summary.totalExpense', 120000)
                ->where('financeData.summary.netBalance', 230000)
                ->where('financeData.summary.totalCount', 3)
            );

        // Delete manual expense entry
        $expense = FinanceEntry::query()->where('type', 'expense')->firstOrFail();
        $this->actingAs($admin)
            ->delete(route('superadmin.finance.destroy', $expense))
            ->assertRedirect('/superadmin#finance');

        $this->assertDatabaseMissing('finance_entries', ['id' => $expense->id]);
    }

    public function test_regular_user_cannot_create_or_delete_finance_entries(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $entry = FinanceEntry::create([
            'type' => 'expense',
            'category' => 'Operasional',
            'title' => 'Biaya Domain',
            'amount' => 150000,
            'entry_date' => now()->format('Y-m-d'),
            'reference_code' => 'FIN-OUT-20261230-TEST01',
        ]);

        $this->actingAs($user)
            ->post(route('superadmin.finance.store'), [
                'type' => 'income',
                'category' => 'Lainnya',
                'title' => 'Unauthorized',
                'amount' => 1000,
                'entry_date' => now()->format('Y-m-d'),
            ])
            ->assertForbidden();

        $this->actingAs($user)
            ->delete(route('superadmin.finance.destroy', $entry))
            ->assertForbidden();
    }
}
