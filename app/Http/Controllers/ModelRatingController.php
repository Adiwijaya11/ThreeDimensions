<?php

namespace App\Http\Controllers;

use App\Models\ModelRating;
use App\Models\ThreeDModel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ModelRatingController extends Controller
{
    public function index(Request $request, string $slug): JsonResponse
    {
        return response()->json($this->buildPayload($slug, $request->user()?->id));
    }

    public function store(Request $request, string $slug): JsonResponse
    {
        $modelExists = ThreeDModel::query()
            ->where('slug', $slug)
            ->where('is_published', true)
            ->exists();

        if (! $modelExists) {
            return response()->json([
                'message' => 'Model 3D tidak ditemukan atau belum dipublikasikan.',
            ], 404);
        }

        $validated = $request->validate(
            [
                'rating' => ['required', 'integer', 'min:1', 'max:5'],
                'comment' => ['nullable', 'string', 'max:500'],
            ],
            [
                'rating.required' => 'Pilih jumlah bintang (1–5) terlebih dahulu.',
                'rating.min' => 'Rating minimal 1 bintang.',
                'rating.max' => 'Rating maksimal 5 bintang.',
            ],
        );

        ModelRating::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'model_slug' => $slug,
            ],
            [
                'rating' => (int) $validated['rating'],
                'comment' => filled($validated['comment'] ?? null)
                    ? trim((string) $validated['comment'])
                    : null,
            ],
        );

        return response()->json([
            'message' => 'Rating Anda berhasil disimpan.',
            ...$this->buildPayload($slug, $request->user()->id),
        ], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildPayload(string $slug, ?int $userId): array
    {
        $rows = ModelRating::query()
            ->with('user:id,name')
            ->where('model_slug', $slug)
            ->latest('updated_at')
            ->get();

        $count = $rows->count();
        $average = $count > 0 ? round((float) $rows->avg('rating'), 1) : 0.0;

        $userEntry = $userId
            ? $rows->firstWhere('user_id', $userId)
            : null;

        return [
            'average' => $average,
            'count' => $count,
            'user_rating' => $userEntry ? [
                'rating' => (int) $userEntry->rating,
                'comment' => $userEntry->comment,
            ] : null,
            'reviews' => $rows->take(10)->map(function (ModelRating $row): array {
                $name = $row->user?->name ?? 'Pengguna';
                $initial = strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $name) ?: 'U', 0, 1));

                return [
                    'id' => $row->id,
                    'author' => $name,
                    'initial' => $initial,
                    'rating' => (int) $row->rating,
                    'comment' => $row->comment,
                    'created_at' => $row->updated_at?->format('d M Y'),
                ];
            })->values()->all(),
        ];
    }
}
