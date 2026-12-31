import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Pagination from '../Pagination';

const CATEGORIES_PER_PAGE = 10;

export default function CategoriesManager({
    categories = [],
    searchQuery,
    onSearchChange,
    lang = 'id',
}) {
    const { flash, errors: pageErrors } = usePage().props;
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
        });

    const trimmedNewName = data.name.trim().toLowerCase();
    const duplicateMatch = trimmedNewName
        ? categories.find((c) => c.name.toLowerCase() === trimmedNewName)
        : null;

    const trimmedEditName = editName.trim().toLowerCase();
    const editDuplicateMatch =
        editingId && trimmedEditName
            ? categories.find(
                  (c) =>
                      c.id !== editingId &&
                      c.name.toLowerCase() === trimmedEditName,
              )
            : null;

    const filteredCategories = categories.filter((cat) => {
        if (!searchQuery.trim()) {
            return true;
        }
        const q = searchQuery.trim().toLowerCase();
        return (
            cat.name.toLowerCase().includes(q) ||
            cat.slug.toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredCategories.length / CATEGORIES_PER_PAGE),
    );
    const safePage = Math.min(currentPage, totalPages);
    const paginatedCategories = filteredCategories.slice(
        (safePage - 1) * CATEGORIES_PER_PAGE,
        safePage * CATEGORIES_PER_PAGE,
    );

    const handleCreate = (event) => {
        event.preventDefault();
        if (!data.name.trim() || duplicateMatch) {
            return;
        }
        post('/superadmin/categories', {
            preserveScroll: true,
            onSuccess: () => reset('name'),
        });
    };

    const startEdit = (cat) => {
        setEditingId(cat.id);
        setEditName(cat.name);
        setConfirmDeleteId(null);
    };

    const handleUpdateName = (cat) => {
        if (!editName.trim() || editDuplicateMatch) {
            return;
        }
        router.patch(
            `/superadmin/categories/${cat.id}`,
            { name: editName.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingId(null);
                    setEditName('');
                },
            },
        );
    };

    const handleToggleActive = (cat) => {
        router.patch(
            `/superadmin/categories/${cat.id}`,
            { is_active: !cat.is_active },
            { preserveScroll: true },
        );
    };

    const handleDelete = (cat) => {
        router.delete(`/superadmin/categories/${cat.id}`, {
            preserveScroll: true,
            onSuccess: () => setConfirmDeleteId(null),
        });
    };

    return (
        <div className="space-y-5">
            {flash?.status && (
                <div
                    role="status"
                    className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534] dark:border-[#166534] dark:bg-[#12261C] dark:text-[#BBF7D0]"
                >
                    {flash.status}
                </div>
            )}

            {/* Inline Create Category Card (No Popup) */}
            <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                <h2 className="font-display text-base font-bold sm:text-lg">
                    {lang === 'id'
                        ? 'Tambah Kategori Baru'
                        : 'Add New Category'}
                </h2>
                <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                    {lang === 'id'
                        ? 'Tambahkan kategori langsung ke daftar MySQL tanpa popup.'
                        : 'Add a category directly to the MySQL list without a popup.'}
                </p>

                <form
                    onSubmit={handleCreate}
                    noValidate
                    className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
                >
                    <div className="flex-1">
                        <label htmlFor="new-category-name" className="sr-only">
                            {lang === 'id' ? 'Nama Kategori' : 'Category Name'}
                        </label>
                        <input
                            id="new-category-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => {
                                setData('name', e.target.value);
                                if (errors.name) {
                                    clearErrors('name');
                                }
                            }}
                            placeholder={
                                lang === 'id'
                                    ? 'Ketik nama kategori baru (mis. Architecture, Vehicles)...'
                                    : 'Type a new category name (e.g. Architecture, Vehicles)...'
                            }
                            aria-invalid={Boolean(
                                duplicateMatch ||
                                    errors.name ||
                                    pageErrors?.category_name,
                            )}
                            className={`h-11 w-full rounded-xl border bg-[#F7F9FC] px-4 text-sm text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-canvas ${
                                duplicateMatch ||
                                errors.name ||
                                pageErrors?.category_name
                                    ? 'border-[#D97706] dark:border-[#FBBF24]'
                                    : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                            }`}
                        />

                        {/* Real-time Duplicate Reminder */}
                        {duplicateMatch && (
                            <p
                                role="alert"
                                className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]"
                            >
                                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="M10 2.5L18 16.5H2L10 2.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
                                    <path d="M10 8V11.5M10 14H10.01" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                                </svg>
                                <span>
                                    {lang === 'id'
                                        ? `Pengingat: Kategori "${duplicateMatch.name}" sudah ada di daftar.`
                                        : `Reminder: Category "${duplicateMatch.name}" already exists.`}
                                </span>
                            </p>
                        )}

                        {!duplicateMatch &&
                            (errors.name || pageErrors?.category_name) && (
                                <p
                                    role="alert"
                                    className="mt-2 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                                >
                                    {errors.name || pageErrors?.category_name}
                                </p>
                            )}
                    </div>

                    <button
                        type="submit"
                        disabled={
                            processing ||
                            !data.name.trim() ||
                            Boolean(duplicateMatch)
                        }
                        className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {processing
                            ? lang === 'id'
                                ? 'Menyimpan...'
                                : 'Saving...'
                            : lang === 'id'
                              ? 'Tambah Kategori'
                              : 'Add Category'}
                    </button>
                </form>
            </section>

            {/* Category List + Search */}
            <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed">
                <div className="flex flex-col gap-3 border-b border-[#DCE4F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-td-surface">
                    <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-bold">
                            {lang === 'id'
                                ? 'Daftar Kategori'
                                : 'Category List'}
                        </h3>
                        <span className="rounded-full bg-[#EEF4FB] px-2.5 py-0.5 text-xs font-semibold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                            {filteredCategories.length}
                        </span>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                        >
                            <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                                <path d="M13.8 13.8L17.5 17.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        </span>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder={
                                lang === 'id'
                                    ? 'Cari kategori...'
                                    : 'Search categories...'
                            }
                            aria-label={
                                lang === 'id'
                                    ? 'Cari kategori'
                                    : 'Search categories'
                            }
                            className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] pr-3 pl-9 text-xs font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-blue focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                        />
                    </div>
                </div>

                {paginatedCategories.length > 0 ? (
                    <>
                        <ul className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                            {paginatedCategories.map((cat) => {
                            const isEditing = editingId === cat.id;
                            const isConfirmingDelete =
                                confirmDeleteId === cat.id;

                            return (
                                <li
                                    key={cat.id}
                                    className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[#F7F9FC] sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:hover:bg-td-surface/40"
                                >
                                    {isEditing ? (
                                        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) =>
                                                        setEditName(
                                                            e.target.value,
                                                        )
                                                    }
                                                    aria-label="Edit nama kategori"
                                                    className="h-10 w-full rounded-xl border border-td-blue bg-white px-3 text-sm font-medium text-td-canvas dark:border-td-blue-bright dark:bg-td-canvas dark:text-td-ink"
                                                />
                                                {editDuplicateMatch && (
                                                    <p className="mt-1 text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]">
                                                        Kategori &ldquo;
                                                        {editDuplicateMatch.name}
                                                        &rdquo; sudah ada.
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    disabled={
                                                        !editName.trim() ||
                                                        Boolean(
                                                            editDuplicateMatch,
                                                        )
                                                    }
                                                    onClick={() =>
                                                        handleUpdateName(cat)
                                                    }
                                                    className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-td-blue-bright px-3.5 text-xs font-semibold text-td-canvas disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {lang === 'id'
                                                        ? 'Simpan'
                                                        : 'Save'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingId(null);
                                                        setEditName('');
                                                    }}
                                                    className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] px-3 text-xs font-semibold text-td-steel dark:border-td-steel dark:text-td-text"
                                                >
                                                    {lang === 'id'
                                                        ? 'Batal'
                                                        : 'Cancel'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                                        cat.is_active
                                                            ? 'bg-td-blue-bright'
                                                            : 'bg-td-slate-mid/40'
                                                    }`}
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">
                                                        {cat.name}
                                                    </p>
                                                    <p className="truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                                        /{cat.slug}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleToggleActive(cat)
                                                    }
                                                    className={`inline-flex h-9 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold transition-colors ${
                                                        cat.is_active
                                                            ? 'bg-[#EEF5FC] text-td-blue hover:bg-td-blue-bright hover:text-td-canvas dark:bg-td-surface dark:text-td-blue-bright'
                                                            : 'bg-[#F4F7FB] text-td-steel hover:text-td-canvas dark:bg-td-canvas dark:text-td-text-soft'
                                                    }`}
                                                >
                                                    {cat.is_active
                                                        ? lang === 'id'
                                                            ? 'Aktif'
                                                            : 'Active'
                                                        : lang === 'id'
                                                          ? 'Nonaktif'
                                                          : 'Hidden'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEdit(cat)
                                                    }
                                                    className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-canvas hover:border-td-blue hover:text-td-blue dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                                                >
                                                    Edit
                                                </button>

                                                {isConfirmingDelete ? (
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    cat,
                                                                )
                                                            }
                                                            className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                                                        >
                                                            {lang === 'id'
                                                                ? 'Yakin Hapus'
                                                                : 'Confirm'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setConfirmDeleteId(
                                                                    null,
                                                                )
                                                            }
                                                            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] px-2.5 text-xs font-semibold text-td-steel dark:border-td-steel dark:text-td-text"
                                                        >
                                                            {lang === 'id'
                                                                ? 'Batal'
                                                                : 'Cancel'}
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setConfirmDeleteId(
                                                                cat.id,
                                                            )
                                                        }
                                                        className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-steel hover:border-[#FCA5A5] hover:text-[#B91C1C] dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-[#991B1B] dark:hover:text-[#FCA5A5]"
                                                    >
                                                        {lang === 'id'
                                                            ? 'Hapus'
                                                            : 'Delete'}
                                                    </button>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </li>
                            );
                        })}
                        </ul>

                        <Pagination
                            currentPage={safePage}
                            totalPages={totalPages}
                            totalItems={filteredCategories.length}
                            itemsPerPage={CATEGORIES_PER_PAGE}
                            onPageChange={setCurrentPage}
                            lang={lang}
                            alwaysShow
                            itemLabel={lang === 'id' ? 'kategori' : 'categories'}
                            className="border-t border-[#DCE4F0] px-4 py-4 sm:px-5 dark:border-td-surface"
                        />
                    </>
                ) : (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-semibold">
                            {lang === 'id'
                                ? 'Tidak ada kategori yang cocok.'
                                : 'No matching categories found.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="mt-3 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                        >
                            {lang === 'id' ? 'Reset Pencarian' : 'Reset Search'}
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}
