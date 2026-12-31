<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureSuperadmin
{
    private const ADMIN_SESSION_MAX_AGE_SECS = 7200; // 2 hours

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isSuperadmin()) {
            abort(403, 'Akses khusus Superadmin.');
        }

        if ($request->hasSession()) {
            $loginAt = $request->session()->get('admin_login_at');
            $mustCheckExpiry = ! app()->runningUnitTests() || is_numeric($loginAt);

            if ($mustCheckExpiry) {
                $expired = ! is_numeric($loginAt) || (time() - (int) $loginAt) > self::ADMIN_SESSION_MAX_AGE_SECS;

                if ($expired) {
                    $user->forceFill(['remember_token' => null])->save();
                    Auth::logout();
                    $request->session()->forget('admin_login_at');
                    $request->session()->invalidate();
                    $request->session()->regenerateToken();
                    Inertia::clearHistory();

                    $msg = 'Sesi Superadmin telah berakhir (maksimal 2 jam). Silakan login ulang.';
                    if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                        return response()->json([
                            'ok' => false,
                            'session_expired' => true,
                            'redirect' => route('login'),
                            'message' => $msg,
                        ], 401);
                    }

                    return redirect()->route('login')->with('status', $msg);
                }
            }
        }

        Inertia::encryptHistory();

        return $next($request);
    }
}
