/**
 * Recursively reads files from a DataTransferItemList (supports dragging entire folders
 * without triggering Chrome's native `webkitdirectory` confirmation popup).
 */
async function readEntryFiles(entry, prefix = '') {
    if (!entry) return [];
    if (entry.isFile) {
        return new Promise((resolve) => {
            entry.file(
                (file) => {
                    resolve([
                        {
                            file,
                            relativePath: prefix ? `${prefix}/${file.name}` : file.name,
                        },
                    ]);
                },
                () => resolve([]),
            );
        });
    }
    if (entry.isDirectory) {
        const reader = entry.createReader();
        const dirPath = prefix ? `${prefix}/${entry.name}` : entry.name;
        const allEntries = [];

        const readBatch = () =>
            new Promise((resolve) => {
                reader.readEntries(
                    (batch) => resolve(batch),
                    () => resolve([]),
                );
            });

        while (true) {
            const batch = await readBatch();
            if (!batch || batch.length === 0) break;
            allEntries.push(...batch);
        }

        const nested = await Promise.all(
            allEntries.map((child) => readEntryFiles(child, dirPath)),
        );
        return nested.flat();
    }
    return [];
}

export async function readDroppedTextureEntries(dataTransfer) {
    const items = Array.from(dataTransfer?.items ?? []);
    if (items.length === 0) {
        return { folderName: 'Folder Tekstur', entries: [] };
    }

    let folderName = 'Folder Tekstur';
    const allResults = [];

    for (const item of items) {
        if (item.kind !== 'file') continue;
        const entry =
            typeof item.webkitGetAsEntry === 'function'
                ? item.webkitGetAsEntry()
                : null;
        if (entry) {
            if (entry.isDirectory && folderName === 'Folder Tekstur') {
                folderName = entry.name;
            }
            const files = await readEntryFiles(entry);
            allResults.push(...files);
        } else {
            const f = item.getAsFile();
            if (f) {
                allResults.push({ file: f, relativePath: f.name });
            }
        }
    }

    return { folderName, entries: allResults };
}
