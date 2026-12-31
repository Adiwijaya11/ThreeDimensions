import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const PAGE_TABS = [
    {
        id: 'about',
        labelId: 'Tentang Kami',
        labelEn: 'About Us',
        href: '/tentang',
    },
    {
        id: 'help',
        labelId: 'Bantuan & FAQ',
        labelEn: 'Help & FAQ',
        href: '/bantuan',
    },
    {
        id: 'terms',
        labelId: 'Syarat & Lisensi',
        labelEn: 'Terms & License',
        href: '/syarat-ketentuan',
    },
    {
        id: 'privacy',
        labelId: 'Kebijakan Privasi',
        labelEn: 'Privacy Policy',
        href: '/privasi',
    },
];

const FAQ_CATEGORIES = [
    { id: 'downloads', labelId: 'Unduhan & Format 3D', labelEn: 'Downloads & 3D' },
    { id: 'payment', labelId: 'Pembayaran & ZannPay', labelEn: 'Payments' },
    { id: 'license', labelId: 'Lisensi', labelEn: 'Licensing' },
    { id: 'account', labelId: 'Akun & Keamanan', labelEn: 'Account' },
];

export default function PagesManager({ pageContents = {}, lang = 'id' }) {
    const [activePage, setActivePage] = useState('about');
    const [editLang, setEditLang] = useState('id'); // id | en
    const [drafts, setDrafts] = useState(() => ({
        about: pageContents.about || {},
        help: pageContents.help || {},
        terms: pageContents.terms || {},
        privacy: pageContents.privacy || {},
    }));
    const [saving, setSaving] = useState(false);
    const [errorText, setErrorText] = useState('');

    useEffect(() => {
        setDrafts({
            about: pageContents.about || {},
            help: pageContents.help || {},
            terms: pageContents.terms || {},
            privacy: pageContents.privacy || {},
        });
    }, [pageContents]);

    const currentMeta =
        PAGE_TABS.find((t) => t.id === activePage) || PAGE_TABS[0];
    const current = drafts[activePage] || {};

    const updateField = (field, value) => {
        setDrafts((prev) => ({
            ...prev,
            [activePage]: {
                ...(prev[activePage] || {}),
                [field]: value,
            },
        }));
    };

    const updateArrayItem = (arrayKey, index, field, value) => {
        setDrafts((prev) => {
            const list = Array.isArray(prev[activePage]?.[arrayKey])
                ? [...prev[activePage][arrayKey]]
                : [];
            list[index] = { ...(list[index] || {}), [field]: value };
            return {
                ...prev,
                [activePage]: {
                    ...(prev[activePage] || {}),
                    [arrayKey]: list,
                },
            };
        });
    };

    const addArrayItem = (arrayKey, template) => {
        setDrafts((prev) => {
            const list = Array.isArray(prev[activePage]?.[arrayKey])
                ? [...prev[activePage][arrayKey]]
                : [];
            list.push(template);
            return {
                ...prev,
                [activePage]: {
                    ...(prev[activePage] || {}),
                    [arrayKey]: list,
                },
            };
        });
    };

    const removeArrayItem = (arrayKey, index) => {
        setDrafts((prev) => {
            const list = Array.isArray(prev[activePage]?.[arrayKey])
                ? [...prev[activePage][arrayKey]]
                : [];
            list.splice(index, 1);
            return {
                ...prev,
                [activePage]: {
                    ...(prev[activePage] || {}),
                    [arrayKey]: list,
                },
            };
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSaving(true);
        setErrorText('');

        router.post(
            '/superadmin/pages',
            {
                page: activePage,
                ...current,
            },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const first = Object.values(errors || {})[0];
                    setErrorText(
                        typeof first === 'string'
                            ? first
                            : 'Periksa kembali isian konten halaman.',
                    );
                },
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <div className="space-y-6">
            {/* Header & Page Switcher */}
            <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="font-display text-lg font-bold text-td-canvas dark:text-td-ink">
                            {lang === 'id'
                                ? 'Kelola Konten Halaman Publik'
                                : 'Manage Public Pages Content'}
                        </h2>
                        <p className="mt-1 text-xs text-td-steel sm:text-sm dark:text-td-text">
                            {lang === 'id'
                                ? 'Ubah teks, daftar FAQ, dan pasal ketentuan untuk halaman Tentang Kami, Bantuan & FAQ, Syarat & Lisensi, dan Kebijakan Privasi.'
                                : 'Edit copy, FAQs, and legal sections for About, Help & FAQ, Terms, and Privacy Policy.'}
                        </p>
                    </div>

                    <a
                        href={currentMeta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                    >
                        {lang === 'id' ? 'Lihat Halaman' : 'Open Page'} &rarr;
                    </a>
                </div>

                {/* 4 Page Tabs + ID/EN Editor Switch */}
                <div className="mt-5 flex flex-col gap-3 border-t border-[#EDF2F8] pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface">
                    <div className="flex flex-wrap gap-1.5">
                        {PAGE_TABS.map((tab) => {
                            const active = activePage === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => {
                                        setActivePage(tab.id);
                                        setErrorText('');
                                    }}
                                    className={`inline-flex h-9 cursor-pointer items-center rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                                        active
                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                            : 'border border-[#DCE4F0] bg-[#F7FAFE] text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                    }`}
                                >
                                    {lang === 'id' ? tab.labelId : tab.labelEn}
                                </button>
                            );
                        })}
                    </div>

                    <div className="inline-flex items-center self-start rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] p-1 dark:border-td-surface dark:bg-td-canvas">
                        {[
                            { id: 'id', label: 'Bahasa Indonesia' },
                            { id: 'en', label: 'English' },
                        ].map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setEditLang(opt.id)}
                                className={`cursor-pointer rounded-lg px-3 py-1 text-[11px] font-bold transition-colors ${
                                    editLang === opt.id
                                        ? 'bg-white text-td-canvas shadow-xs dark:bg-td-recessed dark:text-td-ink'
                                        : 'text-td-steel dark:text-td-text-soft'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Editor Form */}
            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed"
            >
                {errorText && (
                    <div
                        role="alert"
                        className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                    >
                        {errorText}
                    </div>
                )}

                {/* Hero / Header Fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink">
                            Badge Label ({editLang.toUpperCase()})
                        </label>
                        <input
                            type="text"
                            value={current[`badge_${editLang}`] || ''}
                            onChange={(e) =>
                                updateField(`badge_${editLang}`, e.target.value)
                            }
                            className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink">
                            {lang === 'id' ? 'Judul Utama' : 'Main Title'} (
                            {editLang.toUpperCase()})
                        </label>
                        <input
                            type="text"
                            required={editLang === 'id'}
                            value={current[`title_${editLang}`] || ''}
                            onChange={(e) =>
                                updateField(`title_${editLang}`, e.target.value)
                            }
                            className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink">
                            {lang === 'id'
                                ? 'Deskripsi / Subjudul'
                                : 'Subtitle / Description'}{' '}
                            ({editLang.toUpperCase()})
                        </label>
                        <textarea
                            rows={2}
                            value={current[`subtitle_${editLang}`] || ''}
                            onChange={(e) =>
                                updateField(
                                    `subtitle_${editLang}`,
                                    e.target.value,
                                )
                            }
                            className="w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] p-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                        />
                    </div>
                </div>

                {/* ABOUT: Pillars */}
                {activePage === 'about' && (
                    <div className="space-y-3 border-t border-[#EDF2F8] pt-5 dark:border-td-surface">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Pilar Keunggulan Studio'
                                    : 'Studio Pillars'}
                            </h3>
                            <button
                                type="button"
                                onClick={() =>
                                    addArrayItem('pillars', {
                                        title_id: '',
                                        body_id: '',
                                        title_en: '',
                                        body_en: '',
                                    })
                                }
                                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                            >
                                + {lang === 'id' ? 'Tambah Pilar' : 'Add Pillar'}
                            </button>
                        </div>

                        {(current.pillars || []).map((pillar, idx) => (
                            <div
                                key={idx}
                                className="space-y-2.5 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-4 dark:border-td-surface dark:bg-td-canvas/60"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                        Pilar #{idx + 1}
                                    </span>
                                    {(current.pillars || []).length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeArrayItem('pillars', idx)
                                            }
                                            className="cursor-pointer text-[11px] font-semibold text-[#B91C1C] hover:underline dark:text-[#FCA5A5]"
                                        >
                                            {lang === 'id' ? 'Hapus' : 'Remove'}
                                        </button>
                                    )}
                                </div>
                                <input
                                    type="text"
                                    required={editLang === 'id'}
                                    placeholder={`Judul pilar (${editLang.toUpperCase()})`}
                                    value={pillar[`title_${editLang}`] || ''}
                                    onChange={(e) =>
                                        updateArrayItem(
                                            'pillars',
                                            idx,
                                            `title_${editLang}`,
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                />
                                <textarea
                                    rows={2}
                                    required={editLang === 'id'}
                                    placeholder={`Isi penjelasan (${editLang.toUpperCase()})`}
                                    value={pillar[`body_${editLang}`] || ''}
                                    onChange={(e) =>
                                        updateArrayItem(
                                            'pillars',
                                            idx,
                                            `body_${editLang}`,
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-[#DCE4F0] bg-white p-2.5 text-xs font-medium text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* HELP: FAQs */}
                {activePage === 'help' && (
                    <div className="space-y-3 border-t border-[#EDF2F8] pt-5 dark:border-td-surface">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Daftar Pertanyaan (FAQ)'
                                    : 'Frequently Asked Questions'}
                            </h3>
                            <button
                                type="button"
                                onClick={() =>
                                    addArrayItem('faqs', {
                                        id: `faq-${Date.now()}`,
                                        category: 'downloads',
                                        q_id: '',
                                        a_id: '',
                                        q_en: '',
                                        a_en: '',
                                    })
                                }
                                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                            >
                                + {lang === 'id' ? 'Tambah FAQ' : 'Add FAQ'}
                            </button>
                        </div>

                        {(current.faqs || []).map((faq, idx) => (
                            <div
                                key={faq.id || idx}
                                className="space-y-2.5 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-4 dark:border-td-surface dark:bg-td-canvas/60"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                            FAQ #{idx + 1}
                                        </span>
                                        <select
                                            value={faq.category || 'downloads'}
                                            onChange={(e) =>
                                                updateArrayItem(
                                                    'faqs',
                                                    idx,
                                                    'category',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-7 rounded-lg border border-[#DCE4F0] bg-white px-2 text-[11px] font-semibold text-td-canvas dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                        >
                                            {FAQ_CATEGORIES.map((cat) => (
                                                <option
                                                    key={cat.id}
                                                    value={cat.id}
                                                >
                                                    {lang === 'id'
                                                        ? cat.labelId
                                                        : cat.labelEn}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeArrayItem('faqs', idx)
                                        }
                                        className="cursor-pointer text-[11px] font-semibold text-[#B91C1C] hover:underline dark:text-[#FCA5A5]"
                                    >
                                        {lang === 'id' ? 'Hapus' : 'Remove'}
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    required={editLang === 'id'}
                                    placeholder={`Pertanyaan (${editLang.toUpperCase()})`}
                                    value={faq[`q_${editLang}`] || ''}
                                    onChange={(e) =>
                                        updateArrayItem(
                                            'faqs',
                                            idx,
                                            `q_${editLang}`,
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                />
                                <textarea
                                    rows={2}
                                    required={editLang === 'id'}
                                    placeholder={`Jawaban (${editLang.toUpperCase()})`}
                                    value={faq[`a_${editLang}`] || ''}
                                    onChange={(e) =>
                                        updateArrayItem(
                                            'faqs',
                                            idx,
                                            `a_${editLang}`,
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-[#DCE4F0] bg-white p-2.5 text-xs font-medium text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* TERMS & PRIVACY: Sections */}
                {(activePage === 'terms' || activePage === 'privacy') && (
                    <div className="space-y-3 border-t border-[#EDF2F8] pt-5 dark:border-td-surface">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Pasal & Bagian Dokumen'
                                    : 'Document Sections'}
                            </h3>
                            <button
                                type="button"
                                onClick={() =>
                                    addArrayItem('sections', {
                                        title_id: '',
                                        body_id: '',
                                        title_en: '',
                                        body_en: '',
                                    })
                                }
                                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                            >
                                + {lang === 'id' ? 'Tambah Pasal' : 'Add Section'}
                            </button>
                        </div>

                        {(current.sections || []).map((sec, idx) => (
                            <div
                                key={idx}
                                className="space-y-2.5 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-4 dark:border-td-surface dark:bg-td-canvas/60"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                        Pasal #{idx + 1}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeArrayItem('sections', idx)
                                        }
                                        className="cursor-pointer text-[11px] font-semibold text-[#B91C1C] hover:underline dark:text-[#FCA5A5]"
                                    >
                                        {lang === 'id' ? 'Hapus' : 'Remove'}
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    required={editLang === 'id'}
                                    placeholder={`Judul pasal (${editLang.toUpperCase()})`}
                                    value={sec[`title_${editLang}`] || ''}
                                    onChange={(e) =>
                                        updateArrayItem(
                                            'sections',
                                            idx,
                                            `title_${editLang}`,
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                />
                                <textarea
                                    rows={3}
                                    required={editLang === 'id'}
                                    placeholder={`Isi pasal (${editLang.toUpperCase()})`}
                                    value={sec[`body_${editLang}`] || ''}
                                    onChange={(e) =>
                                        updateArrayItem(
                                            'sections',
                                            idx,
                                            `body_${editLang}`,
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-[#DCE4F0] bg-white p-2.5 text-xs font-medium text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink"
                                />
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex justify-end border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60"
                    >
                        {saving
                            ? lang === 'id'
                                ? 'Menyimpan...'
                                : 'Saving...'
                            : lang === 'id'
                              ? `Simpan ${currentMeta.labelId}`
                              : `Save ${currentMeta.labelEn}`}
                    </button>
                </div>
            </form>
        </div>
    );
}
