// ===== ДНК Анализатор — База штаммов и генов =====

const StrainDB = (() => {
    const STORAGE_KEY = 'dna_strain_records_v1';

    const DIRECTIONS = {
        human: { label: 'Люди', short: 'Люди' },
        animal: { label: 'Животные', short: 'Животные' },
        aquaculture: { label: 'Аквакультура', short: 'Аквакультура' }
    };

    const CATEGORIES = {
        bacteria: 'Бактерия',
        parasite: 'Паразит'
    };

    const STATUS = {
        verified: 'Проверено',
        moderation: 'На модерации'
    };

    // Детерминированная демо-последовательность: одинаковая при каждом открытии.
    function makeSequence(seed, length, gcTarget) {
        let state = seed >>> 0;
        const rnd = () => {
            state = (state * 1664525 + 1013904223) >>> 0;
            return state / 4294967296;
        };
        let out = '';
        for (let i = 0; i < length; i++) {
            const r = rnd();
            if (r < gcTarget) out += r < gcTarget / 2 ? 'G' : 'C';
            else out += r < gcTarget + (1 - gcTarget) / 2 ? 'A' : 'T';
        }
        return out;
    }

    const SEED_BASE = [
        {
            id: 'seed-ec-017', species: 'Escherichia coli', strain: 'EC-2024-017',
            category: 'bacteria', direction: 'human',
            host: 'Человек · моча, клинический изолят',
            genes: ['16S rRNA', 'blaCTX-M', 'fimH'],
            genomeLength: 4641652, accession: 'J01859.1',
            org: 'ДГТУ, кафедра микробиологии', source: 'Клиническая лаборатория, Ростов-на-Дону',
            status: 'verified', date: '2026-11-18', fragment: 420, gcTarget: 0.508, seed: 101
        },
        {
            id: 'seed-sa-042', species: 'Staphylococcus aureus', strain: 'SA-2024-042',
            category: 'bacteria', direction: 'human',
            host: 'Человек · раневое отделение',
            genes: ['16S rRNA', 'mecA', 'spa'],
            genomeLength: 2821361, accession: 'CP000253.1',
            org: 'ДГТУ, кафедра микробиологии', source: 'Городская больница № 1',
            status: 'verified', date: '2026-11-12', fragment: 420, gcTarget: 0.328, seed: 102
        },
        {
            id: 'seed-kp-008', species: 'Klebsiella pneumoniae', strain: 'KP-2024-008',
            category: 'bacteria', direction: 'human',
            host: 'Человек · ОРИТ',
            genes: ['16S rRNA', 'blaKPC', 'magA'],
            genomeLength: 5315120, accession: 'CP000647.1',
            org: 'ДГТУ, кафедра микробиологии', source: 'Областная клиническая больница',
            status: 'moderation', date: '2026-11-28', fragment: 420, gcTarget: 0.575, seed: 103
        },
        {
            id: 'seed-gd-004', species: 'Giardia duodenalis', strain: 'GD-2024-004',
            category: 'parasite', direction: 'human',
            host: 'Человек · фекалии',
            genes: ['gdh', 'bg', 'tpi'],
            genomeLength: 11700000, accession: '',
            org: 'ДГТУ, кафедра паразитологии', source: 'Клиническая лаборатория',
            status: 'verified', date: '2026-11-20', fragment: 380, gcTarget: 0.492, seed: 104
        },
        {
            id: 'seed-se-031', species: 'Salmonella enterica', strain: 'SE-2024-031',
            category: 'bacteria', direction: 'animal',
            host: 'Птицеводство · помёт',
            genes: ['16S rRNA', 'invA', 'spvC'],
            genomeLength: 4951383, accession: 'AL513382.1',
            org: 'ДГТУ, кафедра микробиологии', source: 'Птицефабрика, Ростовская область',
            status: 'verified', date: '2026-11-15', fragment: 420, gcTarget: 0.522, seed: 105
        },
        {
            id: 'seed-cj-012', species: 'Campylobacter jejuni', strain: 'CJ-2024-012',
            category: 'bacteria', direction: 'animal',
            host: 'КРС · фекалии',
            genes: ['16S rRNA', 'cadF', 'cdtB'],
            genomeLength: 1641481, accession: 'AL111168.1',
            org: 'ДГТУ, кафедра микробиологии', source: 'Ветеринарная лаборатория',
            status: 'verified', date: '2026-11-09', fragment: 400, gcTarget: 0.305, seed: 106
        },
        {
            id: 'seed-lm-005', species: 'Listeria monocytogenes', strain: 'LM-2024-005',
            category: 'bacteria', direction: 'animal',
            host: 'Молочное хозяйство · смывы',
            genes: ['16S rRNA', 'hlyA', 'inlA'],
            genomeLength: 2944528, accession: 'AL591824.1',
            org: 'ДГТУ, кафедра микробиологии', source: 'Молочный комплекс',
            status: 'moderation', date: '2026-11-26', fragment: 420, gcTarget: 0.380, seed: 107
        },
        {
            id: 'seed-ei-014', species: 'Eimeria spp.', strain: 'EI-2024-014',
            category: 'parasite', direction: 'animal',
            host: 'Птицеводство · подстилка',
            genes: ['ITS1', 'COI'],
            genomeLength: 60000000, accession: '',
            org: 'ДГТУ, кафедра паразитологии', source: 'Птицефабрика',
            status: 'verified', date: '2026-11-22', fragment: 380, gcTarget: 0.410, seed: 108
        },
        {
            id: 'seed-as-021', species: 'Aeromonas salmonicida', strain: 'AS-2024-021',
            category: 'bacteria', direction: 'aquaculture',
            host: 'Радужная форель · почки',
            genes: ['16S rRNA', 'aerA', 'ascV'],
            genomeLength: 4744623, accession: 'CP000645.1',
            org: 'ДГТУ, кафедра аквакультуры', source: 'Рыбоводное хозяйство',
            status: 'verified', date: '2026-11-19', fragment: 420, gcTarget: 0.585, seed: 109
        },
        {
            id: 'seed-va-009', species: 'Vibrio anguillarum', strain: 'VA-2024-009',
            category: 'bacteria', direction: 'aquaculture',
            host: 'Сибас · селезёнка',
            genes: ['16S rRNA', 'vah1', 'empA'],
            genomeLength: 4310000, accession: 'CP002284.1',
            org: 'ДГТУ, кафедра аквакультуры', source: 'Морская ферма',
            status: 'verified', date: '2026-11-11', fragment: 400, gcTarget: 0.445, seed: 110
        },
        {
            id: 'seed-lg-003', species: 'Lactococcus garvieae', strain: 'LG-2024-003',
            category: 'bacteria', direction: 'aquaculture',
            host: 'Форель · кровь',
            genes: ['16S rRNA', 'lctO', 'hly'],
            genomeLength: 2400000, accession: 'AP009332.1',
            org: 'ДГТУ, кафедра аквакультуры', source: 'Рыбоводное хозяйство',
            status: 'moderation', date: '2026-11-30', fragment: 400, gcTarget: 0.388, seed: 111
        },
        {
            id: 'seed-im-006', species: 'Ichthyophthirius multifiliis', strain: 'IM-2024-006',
            category: 'parasite', direction: 'aquaculture',
            host: 'Карп · кожа',
            genes: ['ITS1', '18S rRNA'],
            genomeLength: 48000000, accession: '',
            org: 'ДГТУ, кафедра паразитологии', source: 'Прудовое хозяйство',
            status: 'verified', date: '2026-11-24', fragment: 380, gcTarget: 0.335, seed: 112
        }
    ];

    const SEED = SEED_BASE.map(base => {
        const sequence = makeSequence(base.seed, base.fragment, base.gcTarget);
        const analysis = DNAAnalyzer.analyze(sequence);
        return {
            ...base,
            sequence,
            length: analysis.length,
            gc: parseFloat(analysis.gc),
            tm: analysis.tm
        };
    });

    let currentDetail = null;
    let batchRecords = [];
    let filterState = { search: '', direction: 'all', category: 'all', status: 'all' };

    const $ = (id) => document.getElementById(id);

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtNum(n) {
        return Number(n || 0).toLocaleString('ru-RU');
    }

    function fmtDate(iso) {
        if (!iso) return '—';
        const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
        if (isNaN(d.getTime())) return iso;
        return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function todayIso() {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    function splitGenes(value) {
        const seen = new Set();
        return String(value || '')
            .split(',')
            .map(g => g.trim())
            .filter(g => {
                if (!g || seen.has(g.toLowerCase())) return false;
                seen.add(g.toLowerCase());
                return true;
            });
    }

    function loadUserRecords() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            console.warn('Не удалось прочитать локальные записи:', err);
            return [];
        }
    }

    function saveUserRecords(records) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
            return true;
        } catch (err) {
            console.warn('Не удалось сохранить записи:', err);
            toast('Не удалось сохранить запись: хранилище браузера переполнено');
            return false;
        }
    }

    function addUserRecord(record) {
        const records = loadUserRecords();
        records.unshift(record);
        return saveUserRecords(records);
    }

    function getAllRecords() {
        return [...loadUserRecords(), ...SEED];
    }

    function findRecord(id) {
        return getAllRecords().find(r => r.id === id) || null;
    }

    function getFilteredRecords() {
        const q = filterState.search.trim().toLowerCase();
        return getAllRecords().filter(r => {
            if (filterState.direction !== 'all' && r.direction !== filterState.direction) return false;
            if (filterState.category !== 'all' && r.category !== filterState.category) return false;
            if (filterState.status !== 'all' && r.status !== filterState.status) return false;
            if (!q) return true;
            const haystack = [
                r.species, r.strain, r.host, r.org, r.source, r.accession,
                (r.genes || []).join(' ')
            ].join(' ').toLowerCase();
            return haystack.includes(q);
        });
    }

    function cardHTML(r) {
        const dir = DIRECTIONS[r.direction] || DIRECTIONS.human;
        const genes = r.genes || [];
        const shown = genes.slice(0, 4).map(g => `<span class="gene-chip">${escapeHtml(g)}</span>`).join('');
        const more = genes.length > 4 ? `<span class="gene-chip gene-chip-more">+${genes.length - 4}</span>` : '';
        return `
            <article class="strain-card dir-${escapeHtml(r.direction)}" data-id="${escapeHtml(r.id)}">
                <div class="strain-card-top">
                    <span class="dir-badge">${escapeHtml(dir.label)}</span>
                    <span class="status-badge ${r.status === 'verified' ? 'is-verified' : 'is-moderation'}">${escapeHtml(STATUS[r.status] || r.status)}</span>
                </div>
                <h3 class="strain-species"><i>${escapeHtml(r.species)}</i></h3>
                <div class="strain-id">${escapeHtml(r.strain)} · ${escapeHtml(CATEGORIES[r.category] || '')}</div>
                <p class="strain-host">${escapeHtml(r.host || 'Источник не указан')}</p>
                <div class="strain-genes">${shown}${more}</div>
                <div class="strain-metrics">
                    <div><b>${Number(r.gc).toFixed(1)}%</b><span>GC</span></div>
                    <div><b>${fmtNum(r.length)}</b><span>п.н.</span></div>
                    <div><b>${genes.length}</b><span>генов</span></div>
                </div>
                <div class="strain-foot">
                    <span>${escapeHtml(r.org || 'Организация не указана')}</span>
                    <span>${fmtDate(r.date)}</span>
                </div>
                <div class="strain-actions">
                    <button class="btn btn-secondary btn-sm" type="button" data-action="detail" data-id="${escapeHtml(r.id)}">Подробнее</button>
                    <button class="btn btn-primary btn-sm" type="button" data-action="analyze" data-id="${escapeHtml(r.id)}">В анализатор</button>
                </div>
            </article>`;
    }

    function render() {
        const all = getAllRecords();
        const filtered = getFilteredRecords();
        const grid = $('strainGrid');

        grid.innerHTML = filtered.length
            ? filtered.map(cardHTML).join('')
            : `<div class="empty-state"><p>По фильтрам ничего не найдено.</p><button class="btn btn-secondary" type="button" id="emptyReset">Сбросить фильтры</button></div>`;

        $('resultCount').textContent = `Записей: ${filtered.length} из ${all.length}`;
        $('statTotal').textContent = all.length;
        $('statVerified').textContent = all.filter(r => r.status === 'verified').length;
        $('statPending').textContent = all.filter(r => r.status === 'moderation').length;

        const genes = new Set();
        all.forEach(r => (r.genes || []).forEach(g => genes.add(g.toLowerCase())));
        $('statGenes').textContent = genes.size;

        const emptyReset = $('emptyReset');
        if (emptyReset) emptyReset.addEventListener('click', resetFilters);
    }

    function resetFilters() {
        filterState = { search: '', direction: 'all', category: 'all', status: 'all' };
        $('searchInput').value = '';
        $('directionFilter').value = 'all';
        $('categoryFilter').value = 'all';
        $('statusFilter').value = 'all';
        render();
    }

    // ===== Модальные окна =====
    function openModal(id) {
        const modal = $(id);
        if (!modal) return;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        const focusable = modal.querySelector('input, textarea, select, button');
        if (focusable) setTimeout(() => focusable.focus(), 60);
    }

    function closeModal(id) {
        const modal = $(id);
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.modal.is-open')) document.body.classList.remove('modal-open');
    }

    function closeAllModals() {
        document.querySelectorAll('.modal.is-open').forEach(m => closeModal(m.id));
    }

    let toastTimer = null;
    function toast(message) {
        const el = $('toast');
        if (!el) return;
        el.textContent = message;
        el.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3600);
    }

    // ===== Анализ последовательности =====
    function extractSequence(raw) {
        if (!raw || !raw.trim()) return '';
        let sequence = raw;
        if (raw.includes('>')) sequence = DNAAnalyzer.parseFasta(raw).sequence;
        return DNAAnalyzer.cleanSequence(sequence);
    }

    function analyzeText(sequence) {
        if (!sequence) return null;
        const analysis = DNAAnalyzer.analyze(sequence);
        return {
            length: analysis.length,
            gc: parseFloat(analysis.gc),
            tm: analysis.tm
        };
    }

    function updateLiveAnalysis() {
        const hint = $('liveAnalysis');
        const sequence = extractSequence($('fSequence').value);
        if (!sequence) {
            hint.textContent = 'Вставьте последовательность — анализ появится автоматически';
            hint.classList.remove('is-ready');
            return;
        }
        const a = analyzeText(sequence);
        hint.innerHTML = `Длина: <b>${fmtNum(a.length)}</b> п.н. · GC: <b>${a.gc.toFixed(1)}%</b> · Tm: <b>${a.tm} °C</b> · запись уйдёт на модерацию`;
        hint.classList.add('is-ready');
    }

    // ===== Карточка записи =====
    function openDetail(record) {
        if (!record) return;
        currentDetail = record;
        const dir = DIRECTIONS[record.direction] || DIRECTIONS.human;
        const genome = record.genomeLength
            ? `${fmtNum(record.genomeLength)} п.н.`
            : 'не указан';
        const rows = [
            ['Вид', `<i>${escapeHtml(record.species)}</i>`],
            ['Штамм / изолят', escapeHtml(record.strain)],
            ['Тип', escapeHtml(CATEGORIES[record.category] || '—')],
            ['Направление', escapeHtml(dir.label)],
            ['Хозяин / источник', escapeHtml(record.host || '—')],
            ['Гены и маркеры', (record.genes || []).map(g => `<span class="gene-chip">${escapeHtml(g)}</span>`).join('') || '—'],
            ['Организация', escapeHtml(record.org || '—')],
            ['Источник записи', escapeHtml(record.source || '—')],
            ['Accession', escapeHtml(record.accession || '—')],
            ['Статус', `<span class="status-badge ${record.status === 'verified' ? 'is-verified' : 'is-moderation'}">${escapeHtml(STATUS[record.status] || record.status)}</span>`],
            ['Дата', fmtDate(record.date)],
            ['Геном', genome]
        ];

        const seq = record.sequence || '';
        const preview = seq.slice(0, 180) + (seq.length > 180 ? '…' : '');

        $('detailTitle').innerHTML = `${escapeHtml(record.species)} <span class="detail-strain">${escapeHtml(record.strain)}</span>`;
        $('detailBody').innerHTML = `
            <div class="detail-metrics">
                <div><b>${fmtNum(record.length)}</b><span>длина фрагмента, п.н.</span></div>
                <div><b>${Number(record.gc).toFixed(1)}%</b><span>GC-состав</span></div>
                <div><b>${record.tm || '—'} °C</b><span>Tm</span></div>
                <div><b>${(record.genes || []).length}</b><span>генов в записи</span></div>
            </div>
            <dl class="detail-list">
                ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
            </dl>
            <div class="detail-sequence">
                <div class="detail-sequence-head">
                    <span>Последовательность (фрагмент)</span>
                    <span>${fmtNum(seq.length)} п.н.</span>
                </div>
                <pre class="seq-preview">${escapeHtml(preview)}</pre>
                <p class="detail-note">Демонстрационный фрагмент для пилота. В рабочей версии запись хранит полную последовательность и историю версий.</p>
            </div>`;

        $('detailFoot').innerHTML = `
            <button class="btn btn-secondary" type="button" data-close="detailModal">Закрыть</button>
            <button class="btn btn-secondary" type="button" data-detail-action="fasta">Скачать FASTA</button>
            <button class="btn btn-secondary" type="button" data-detail-action="print">Печать отчёта</button>
            <button class="btn btn-primary" type="button" data-detail-action="analyze">Открыть в анализаторе</button>`;

        openModal('detailModal');
    }

    function downloadBlob(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    function recordFasta(record) {
        const header = `${record.species} ${record.strain} | ${(record.genes || []).join(', ')} | ${record.org || ''}`;
        const sequence = record.sequence || '';
        const wrapped = sequence.match(/.{1,80}/g) || [];
        return `>${header}\n${wrapped.join('\n')}\n`;
    }

    function printReport(record) {
        const dir = DIRECTIONS[record.direction] || DIRECTIONS.human;
        const genes = (record.genes || []).join(', ') || '—';
        const html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8">
            <title>Отчёт — ${escapeHtml(record.species)} ${escapeHtml(record.strain)}</title>
            <style>
                body{font-family:'Segoe UI',Arial,sans-serif;color:#111;margin:36px;line-height:1.5}
                h1{font-size:22px;margin:0 0 4px} h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#555;margin:24px 0 8px}
                .muted{color:#666;font-size:13px} table{width:100%;border-collapse:collapse;margin-top:8px}
                td{padding:7px 10px;border-bottom:1px solid #ddd;vertical-align:top;font-size:14px}
                td:first-child{width:34%;color:#555}
                .metrics{display:flex;gap:10px;margin-top:12px}
                .metric{flex:1;border:1px solid #ddd;border-radius:8px;padding:10px 12px}
                .metric b{display:block;font-size:18px} .metric span{font-size:11px;color:#666}
                pre{background:#f4f6f8;padding:12px;border-radius:6px;font-size:11px;white-space:pre-wrap;word-break:break-all}
                .foot{margin-top:28px;font-size:11px;color:#777;border-top:1px solid #ddd;padding-top:10px}
            </style></head><body>
            <h1>${escapeHtml(record.species)} <span style="font-weight:400">${escapeHtml(record.strain)}</span></h1>
            <div class="muted">Отчёт платформы «ДНК Анализатор» · ${fmtDate(record.date)} · ${escapeHtml(record.org || '')}</div>
            <h2>Паспорт записи</h2>
            <table>
                <tr><td>Направление</td><td>${escapeHtml(dir.label)}</td></tr>
                <tr><td>Тип организма</td><td>${escapeHtml(CATEGORIES[record.category] || '—')}</td></tr>
                <tr><td>Хозяин / источник</td><td>${escapeHtml(record.host || '—')}</td></tr>
                <tr><td>Гены и маркеры</td><td>${escapeHtml(genes)}</td></tr>
                <tr><td>Accession</td><td>${escapeHtml(record.accession || '—')}</td></tr>
                <tr><td>Статус</td><td>${escapeHtml(STATUS[record.status] || record.status)}</td></tr>
                <tr><td>Источник записи</td><td>${escapeHtml(record.source || '—')}</td></tr>
            </table>
            <h2>Результаты анализа</h2>
            <div class="metrics">
                <div class="metric"><b>${fmtNum(record.length)}</b><span>длина, п.н.</span></div>
                <div class="metric"><b>${Number(record.gc).toFixed(1)}%</b><span>GC-состав</span></div>
                <div class="metric"><b>${record.tm || '—'} °C</b><span>Tm</span></div>
            </div>
            <h2>Последовательность</h2>
            <pre>${escapeHtml((record.sequence || '').slice(0, 600))}${(record.sequence || '').length > 600 ? '\n…' : ''}</pre>
            <div class="foot">Демонстрационный отчёт для пилота в ДГТУ. Не является медицинским заключением.</div>
            </body></html>`;

        const w = window.open('', '_blank');
        if (!w) {
            toast('Разрешите всплывающие окна, чтобы напечатать отчёт');
            return;
        }
        w.document.open();
        w.document.write(html);
        w.document.close();
        w.focus();
        setTimeout(() => w.print(), 350);
    }

    // ===== Экспорт =====
    function csvCell(value) {
        const s = String(value == null ? '' : value);
        return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }

    function exportCsv() {
        const records = getFilteredRecords();
        if (!records.length) {
            toast('Нет записей для экспорта');
            return;
        }
        const header = ['Вид', 'Штамм', 'Тип', 'Направление', 'Хозяин', 'Гены', 'GC, %', 'Длина, п.н.', 'Статус', 'Организация', 'Дата', 'Accession'];
        const rows = records.map(r => [
            r.species, r.strain, CATEGORIES[r.category] || '', (DIRECTIONS[r.direction] || {}).label || '',
            r.host, (r.genes || []).join(', '), Number(r.gc).toFixed(2), r.length,
            STATUS[r.status] || r.status, r.org, r.date, r.accession
        ]);
        const csv = '\uFEFF' + [header, ...rows].map(row => row.map(csvCell).join(';')).join('\r\n');
        downloadBlob(csv, 'dna_strains.csv', 'text/csv;charset=utf-8');
        toast(`Экспортировано записей: ${records.length}`);
    }

    function exportFasta() {
        const records = getFilteredRecords().filter(r => r.sequence);
        if (!records.length) {
            toast('Нет последовательностей для экспорта');
            return;
        }
        downloadBlob(records.map(recordFasta).join(''), 'dna_strains.fasta', 'text/plain;charset=utf-8');
        toast(`Экспортировано последовательностей: ${records.length}`);
    }

    // ===== Внесение записи =====
    function makeRecord(data) {
        const analysis = analyzeText(data.sequence);
        return {
            id: 'user-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
            species: data.species.trim(),
            strain: data.strain.trim(),
            category: data.category,
            direction: data.direction,
            host: data.host.trim() || 'Не указан',
            genes: data.genes.length ? data.genes : ['Не указаны'],
            org: data.org.trim() || 'Не указана',
            source: data.source || 'Внесено через форму',
            accession: (data.accession || '').trim(),
            status: 'moderation',
            date: todayIso(),
            sequence: data.sequence,
            length: analysis.length,
            gc: analysis.gc,
            tm: analysis.tm,
            genomeLength: null
        };
    }

    function openInAnalyzer(record) {
        if (!record || !record.sequence) {
            toast('У записи нет последовательности');
            return;
        }
        try {
            localStorage.setItem('dna_pending_sequence', JSON.stringify({
                name: `${record.species} ${record.strain}`,
                sequence: record.sequence
            }));
        } catch (err) {
            console.warn(err);
        }
        window.location.href = 'analysis.html';
    }

    // ===== Пакетная загрузка =====
    function parseFastaMulti(text) {
        const records = [];
        let current = null;
        text.split(/\r?\n/).forEach(line => {
            const trimmed = line.trim();
            if (!trimmed) return;
            if (trimmed.startsWith('>')) {
                if (current) records.push(current);
                current = { header: trimmed.slice(1).trim(), sequence: '' };
            } else if (current) {
                current.sequence += trimmed;
            }
        });
        if (current) records.push(current);
        return records
            .map((r, i) => {
                const sequence = DNAAnalyzer.cleanSequence(r.sequence);
                const parts = r.header.split(/\s+/).filter(Boolean);
                const species = parts.slice(0, 2).join(' ') || `Изолят ${i + 1}`;
                const strain = parts.slice(2).join(' ') || `BATCH-${String(i + 1).padStart(3, '0')}`;
                return { species, strain, sequence };
            })
            .filter(r => r.sequence.length >= 20);
    }

    function renderBatchPreview() {
        const preview = $('batchPreview');
        const submit = $('batchSubmit');
        if (!batchRecords.length) {
            preview.textContent = 'Файл не выбран или не содержит последовательностей длиннее 20 п.н.';
            submit.disabled = true;
            return;
        }
        preview.innerHTML = `<b>Найдено записей: ${batchRecords.length}</b>` + batchRecords.slice(0, 6).map(r => {
            const a = analyzeText(r.sequence);
            return `<div class="batch-row"><span><i>${escapeHtml(r.species)}</i> ${escapeHtml(r.strain)}</span><span>${fmtNum(a.length)} п.н. · GC ${a.gc.toFixed(1)}%</span></div>`;
        }).join('') + (batchRecords.length > 6 ? `<div class="batch-row muted">… и ещё ${batchRecords.length - 6}</div>` : '');
        submit.disabled = false;
    }

    // ===== Инициализация =====
    function bindEvents() {
        $('searchInput').addEventListener('input', e => {
            filterState.search = e.target.value;
            render();
        });
        $('directionFilter').addEventListener('change', e => {
            filterState.direction = e.target.value;
            render();
        });
        $('categoryFilter').addEventListener('change', e => {
            filterState.category = e.target.value;
            render();
        });
        $('statusFilter').addEventListener('change', e => {
            filterState.status = e.target.value;
            render();
        });
        $('resetFilters').addEventListener('click', resetFilters);

        $('addRecordBtn').addEventListener('click', () => openModal('addModal'));
        $('batchBtn').addEventListener('click', () => openModal('batchModal'));

        document.addEventListener('click', e => {
            const closer = e.target.closest('[data-close]');
            if (closer) closeModal(closer.dataset.close);
        });
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', e => {
                if (e.target === modal) closeModal(modal.id);
            });
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') closeAllModals();
        });

        $('strainGrid').addEventListener('click', e => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const record = findRecord(btn.dataset.id);
            if (!record) return;
            if (btn.dataset.action === 'detail') openDetail(record);
            if (btn.dataset.action === 'analyze') openInAnalyzer(record);
        });

        $('detailFoot').addEventListener('click', e => {
            const btn = e.target.closest('[data-detail-action]');
            if (!btn || !currentDetail) return;
            if (btn.dataset.detailAction === 'fasta') {
                downloadBlob(recordFasta(currentDetail), `${currentDetail.species.replace(/\s+/g, '_')}_${currentDetail.strain}.fasta`, 'text/plain;charset=utf-8');
            }
            if (btn.dataset.detailAction === 'print') printReport(currentDetail);
            if (btn.dataset.detailAction === 'analyze') openInAnalyzer(currentDetail);
        });

        $('fSequence').addEventListener('input', () => {
            clearTimeout(window.__strainLiveTimer);
            window.__strainLiveTimer = setTimeout(updateLiveAnalysis, 180);
        });

        $('fillSample').addEventListener('click', () => {
            const sample = SEED[0];
            $('fSpecies').value = sample.species;
            $('fStrain').value = 'EC-2026-001';
            $('fCategory').value = sample.category;
            $('fDirection').value = sample.direction;
            $('fHost').value = 'Человек · клинический изолят';
            $('fGenes').value = sample.genes.join(', ');
            $('fOrg').value = 'ДГТУ, кафедра микробиологии';
            $('fAccession').value = sample.accession;
            $('fSequence').value = `>${sample.species} EC-2026-001 16S rRNA\n${sample.sequence}`;
            updateLiveAnalysis();
        });

        $('addForm').addEventListener('submit', e => {
            e.preventDefault();
            const sequence = extractSequence($('fSequence').value);
            if (sequence.length < 20) {
                toast('Вставьте последовательность длиной не менее 20 п.н.');
                return;
            }
            const record = makeRecord({
                species: $('fSpecies').value,
                strain: $('fStrain').value,
                category: $('fCategory').value,
                direction: $('fDirection').value,
                host: $('fHost').value,
                genes: splitGenes($('fGenes').value),
                org: $('fOrg').value,
                accession: $('fAccession').value,
                source: 'Внесено через форму',
                sequence
            });
            if (!record.species || !record.strain) {
                toast('Укажите вид и штамм');
                return;
            }
            if (!addUserRecord(record)) return;
            closeModal('addModal');
            $('addForm').reset();
            $('liveAnalysis').textContent = 'Вставьте последовательность — анализ появится автоматически';
            $('liveAnalysis').classList.remove('is-ready');
            render();
            toast(`Запись ${record.species} ${record.strain} отправлена на модерацию`);
        });

        $('batchFile').addEventListener('change', e => {
            const file = e.target.files[0];
            if (!file) {
                batchRecords = [];
                renderBatchPreview();
                return;
            }
            const reader = new FileReader();
            reader.onload = ev => {
                batchRecords = parseFastaMulti(String(ev.target.result || ''));
                renderBatchPreview();
            };
            reader.onerror = () => {
                batchRecords = [];
                renderBatchPreview();
                toast('Не удалось прочитать файл');
            };
            reader.readAsText(file);
        });

        $('batchForm').addEventListener('submit', e => {
            e.preventDefault();
            if (!batchRecords.length) {
                toast('В файле нет подходящих последовательностей');
                return;
            }
            const genes = splitGenes($('batchGenes').value);
            const category = $('batchCategory').value;
            const direction = $('batchDirection').value;
            const org = $('batchOrg').value;
            const created = batchRecords.map(r => makeRecord({
                species: r.species,
                strain: r.strain,
                category,
                direction,
                host: 'Не указан',
                genes,
                org,
                accession: '',
                source: 'Пакетная загрузка FASTA',
                sequence: r.sequence
            }));
            const existing = loadUserRecords();
            const ok = saveUserRecords([...created, ...existing]);
            if (!ok) return;
            closeModal('batchModal');
            $('batchForm').reset();
            $('batchGenes').value = '16S rRNA';
            batchRecords = [];
            renderBatchPreview();
            render();
            toast(`Добавлено записей: ${created.length}. Все отправлены на модерацию`);
        });

        $('exportCsv').addEventListener('click', exportCsv);
        $('exportFasta').addEventListener('click', exportFasta);
    }

    function init() {
        bindEvents();
        render();
    }

    return { init, render, getAllRecords, getFilteredRecords, openDetail };
})();

document.addEventListener('DOMContentLoaded', () => StrainDB.init());
