<!DOCTYPE html>
<html lang="id" class="dark">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <title>404 - Halaman Tidak Ditemukan | {{ config('app.name', 'ThreeDimensions') }}</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body {
                min-height: 100dvh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px;
                background: #0B1220;
                color: #F1F5F9;
                font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            }
            .card {
                width: 100%;
                max-width: 520px;
                border-radius: 24px;
                border: 1px solid #1E293B;
                background: #111A2E;
                padding: 40px 32px;
                text-align: center;
            }
            .code {
                display: inline-block;
                border-radius: 999px;
                border: 1px solid rgba(56, 189, 248, 0.35);
                background: rgba(56, 189, 248, 0.1);
                color: #7DD3FC;
                font-size: 12px;
                font-weight: 700;
                letter-spacing: 0.12em;
                padding: 6px 14px;
                text-transform: uppercase;
            }
            h1 {
                margin-top: 20px;
                font-size: 28px;
                font-weight: 800;
                letter-spacing: -0.02em;
                color: #F8FAFC;
            }
            p {
                margin-top: 10px;
                font-size: 14px;
                line-height: 1.6;
                color: #94A3B8;
            }
            .actions {
                margin-top: 28px;
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                justify-content: center;
            }
            .btn-primary {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                height: 44px;
                padding: 0 22px;
                border-radius: 12px;
                background: #6CB4EE;
                color: #0B1220;
                font-size: 13px;
                font-weight: 700;
                text-decoration: none;
            }
            .btn-primary:hover { background: #5BA3E0; }
            .btn-secondary {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                height: 44px;
                padding: 0 18px;
                border-radius: 12px;
                border: 1px solid #2A3A54;
                background: #0B1220;
                color: #E2E8F0;
                font-size: 13px;
                font-weight: 600;
                text-decoration: none;
            }
            .btn-secondary:hover { border-color: #6CB4EE; }
        </style>
    </head>
    <body>
        <main class="card">
            <span class="code">Error 404</span>
            <h1>Halaman Tidak Ditemukan</h1>
            <p>
                Tautan atau aset 3D yang Anda cari mungkin sudah dipindahkan, dihapus, atau alamat URL belum tepat.
            </p>
            <div class="actions">
                <a href="{{ url('/') }}" class="btn-primary">Kembali ke Katalog 3D</a>
                <a href="{{ url('/bantuan') }}" class="btn-secondary">Bantuan &amp; FAQ</a>
            </div>
        </main>
    </body>
</html>
