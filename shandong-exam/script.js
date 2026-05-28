// ===== 山东省16地市公务员招录数据 =====
const citiesData = [
    {
        id: 'jinan',
        name: '济南市',
        nameEn: 'Jinan',
        totalRecruits: 856,
        positions: 412,
        status: 'open',
        registrationStart: '2026-05-20',
        registrationEnd: '2026-06-05',
        examDate: '2026-07-12',
        education: '本科及以上',
        departments: ['市委办公厅', '市发改委', '市公安局', '市财政局', '市住建局', '市教育局'],
        hotPositions: ['综合管理岗', '行政执法岗', '财务审计岗'],
        notes: '部分岗位要求中共党员，公安岗位需体能测试。'
    },
    {
        id: 'qingdao',
        name: '青岛市',
        nameEn: 'Qingdao',
        totalRecruits: 1024,
        positions: 498,
        status: 'open',
        registrationStart: '2026-05-18',
        registrationEnd: '2026-06-02',
        examDate: '2026-07-12',
        education: '本科及以上',
        departments: ['市政府办公厅', '市科技局', '市海洋发展局', '市商务局', '市文旅局', '西海岸新区管委会'],
        hotPositions: ['经济管理岗', '外事翻译岗', '海洋产业岗'],
        notes: '西海岸新区岗位享受新区人才补贴政策，部分岗位要求英语六级。'
    },
    {
        id: 'zibo',
        name: '淄博市',
        nameEn: 'Zibo',
        totalRecruits: 432,
        positions: 215,
        status: 'upcoming',
        registrationStart: '2026-06-10',
        registrationEnd: '2026-06-25',
        examDate: '2026-07-26',
        education: '本科及以上',
        departments: ['市工信局', '市人社局', '市生态环境局', '市应急管理局'],
        hotPositions: ['工业管理岗', '环保技术岗', '安全生产岗'],
        notes: '化工、材料类专业需求较大，部分岗位有专业限制。'
    },
    {
        id: 'zaozhuang',
        name: '枣庄市',
        nameEn: 'Zaozhuang',
        totalRecruits: 287,
        positions: 142,
        status: 'upcoming',
        registrationStart: '2026-06-15',
        registrationEnd: '2026-06-30',
        examDate: '2026-07-26',
        education: '本科及以上',
        departments: ['市发改委', '市交通局', '市农业农村局', '市文旅局'],
        hotPositions: ['乡村振兴岗', '交通规划岗', '文旅推广岗'],
        notes: '乡镇基层岗位占比约40%，部分岗位放宽至大专学历。'
    },
    {
        id: 'dongying',
        name: '东营市',
        nameEn: 'Dongying',
        totalRecruits: 198,
        positions: 96,
        status: 'upcoming',
        registrationStart: '2026-06-20',
        registrationEnd: '2026-07-05',
        examDate: '2026-08-02',
        education: '本科及以上',
        departments: ['市自然资源局', '市生态环境局', '市油地校融合办'],
        hotPositions: ['能源管理岗', '环境监测岗', '项目规划岗'],
        notes: '石油化工、新能源方向岗位优先考虑相关专业背景。'
    },
    {
        id: 'yantai',
        name: '烟台市',
        nameEn: 'Yantai',
        totalRecruits: 645,
        positions: 320,
        status: 'open',
        registrationStart: '2026-05-22',
        registrationEnd: '2026-06-08',
        examDate: '2026-07-12',
        education: '本科及以上',
        departments: ['市海洋渔业局', '市工信局', '市商务局', '市人社局', '烟台开发区管委'],
        hotPositions: ['海洋经济岗', '对外贸易岗', '信息技术岗'],
        notes: '开发区岗位提供人才公寓，部分岗位面向全国引才。'
    },
    {
        id: 'weifang',
        name: '潍坊市',
        nameEn: 'Weifang',
        totalRecruits: 578,
        positions: 286,
        status: 'open',
        registrationStart: '2026-05-25',
        registrationEnd: '2026-06-10',
        examDate: '2026-07-19',
        education: '本科及以上',
        departments: ['市农业农村局', '市工信局', '市教育局', '市卫健委'],
        hotPositions: ['农业管理岗', '教育行政岗', '卫生管理岗'],
        notes: '现代农业、制造业相关岗位较多，部分岗位要求基层工作经历。'
    },
    {
        id: 'jining',
        name: '济宁市',
        nameEn: 'Jining',
        totalRecruits: 523,
        positions: 258,
        status: 'open',
        registrationStart: '2026-05-20',
        registrationEnd: '2026-06-05',
        examDate: '2026-07-12',
        education: '本科及以上',
        departments: ['市文旅局', '市工信局', '市住建局', '市交通局'],
        hotPositions: ['文化旅游岗', '工程建设岗', '交通管理岗'],
        notes: '文化旅游类岗位需求增长明显，部分岗位需相关资格证书。'
    },
    {
        id: 'taian',
        name: '泰安市',
        nameEn: 'Tai\'an',
        totalRecruits: 345,
        positions: 170,
        status: 'upcoming',
        registrationStart: '2026-06-10',
        registrationEnd: '2026-06-28',
        examDate: '2026-07-26',
        education: '本科及以上',
        departments: ['市文旅局', '市自然资源局', '市生态环境局', '市体育局'],
        hotPositions: ['景区管理岗', '生态保护岗', '体育产业岗'],
        notes: '泰山景区管理岗位有体能要求，部分岗位需野外工作。'
    },
    {
        id: 'weihai',
        name: '威海市',
        nameEn: 'Weihai',
        totalRecruits: 312,
        positions: 156,
        status: 'upcoming',
        registrationStart: '2026-06-05',
        registrationEnd: '2026-06-22',
        examDate: '2026-07-26',
        education: '本科及以上',
        departments: ['市海洋发展局', '市商务局', '市外事办', '市人社局'],
        hotPositions: ['对韩贸易岗', '海洋管理岗', '外事服务岗'],
        notes: '对韩经贸岗位需求突出，朝鲜语专业优先，提供人才引进补贴。'
    },
    {
        id: 'rizhao',
        name: '日照市',
        nameEn: 'Rizhao',
        totalRecruits: 234,
        positions: 118,
        status: 'upcoming',
        registrationStart: '2026-06-15',
        registrationEnd: '2026-07-01',
        examDate: '2026-08-02',
        education: '本科及以上',
        departments: ['市海洋发展局', '市文旅局', '市交通局', '市生态环境局'],
        hotPositions: ['港口管理岗', '滨海旅游岗', '生态环保岗'],
        notes: '港口物流、滨海旅游方向岗位特色鲜明，部分岗位面向应届生。'
    },
    {
        id: 'linyi',
        name: '临沂市',
        nameEn: 'Linyi',
        totalRecruits: 712,
        positions: 356,
        status: 'open',
        registrationStart: '2026-05-18',
        registrationEnd: '2026-06-03',
        examDate: '2026-07-12',
        education: '本科及以上',
        departments: ['市商务局', '市工信局', '市农业农村局', '市人社局', '市卫健委'],
        hotPositions: ['商贸物流岗', '产业发展岗', '乡村振兴岗'],
        notes: '物流、商贸类专业需求旺盛，临沂商城相关岗位特色突出。'
    },
    {
        id: 'dezhou',
        name: '德州市',
        nameEn: 'Dezhou',
        totalRecruits: 378,
        positions: 188,
        status: 'upcoming',
        registrationStart: '2026-06-12',
        registrationEnd: '2026-06-28',
        examDate: '2026-07-26',
        education: '本科及以上',
        departments: ['市农业农村局', '市工信局', '市住建局', '市卫健委'],
        hotPositions: ['现代农业岗', '城乡规划岗', '公共卫生岗'],
        notes: '现代农业示范区岗位提供安家补贴，部分岗位放宽年龄限制。'
    },
    {
        id: 'liaocheng',
        name: '聊城市',
        nameEn: 'Liaocheng',
        totalRecruits: 298,
        positions: 148,
        status: 'upcoming',
        registrationStart: '2026-06-18',
        registrationEnd: '2026-07-03',
        examDate: '2026-08-02',
        education: '本科及以上',
        departments: ['市文旅局', '市农业农村局', '市教育局', '市水利局'],
        hotPositions: ['运河文化岗', '水利工程岗', '基础教育岗'],
        notes: '大运河文化带建设相关岗位新增，水利专业人才优先。'
    },
    {
        id: 'binzhou',
        name: '滨州市',
        nameEn: 'Binzhou',
        totalRecruits: 256,
        positions: 126,
        status: 'upcoming',
        registrationStart: '2026-06-20',
        registrationEnd: '2026-07-05',
        examDate: '2026-08-02',
        education: '本科及以上',
        departments: ['市工信局', '市生态环境局', '市农业农村局', '市卫健委'],
        hotPositions: ['化工管理岗', '环保监察岗', '基层医疗岗'],
        notes: '化工产业转型升级岗位需求增加，相关专业背景优先考虑。'
    },
    {
        id: 'heze',
        name: '菏泽市',
        nameEn: 'Heze',
        totalRecruits: 456,
        positions: 228,
        status: 'open',
        registrationStart: '2026-05-22',
        registrationEnd: '2026-06-07',
        examDate: '2026-07-19',
        education: '本科及以上',
        departments: ['市农业农村局', '市商务局', '市人社局', '市卫健委', '市文旅局'],
        hotPositions: ['乡村振兴岗', '电子商务岗', '中医药产业岗'],
        notes: '乡村振兴重点县岗位提供基层补贴，部分岗位不限专业。'
    }
];

// ===== 工具函数 =====
function formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function getStatusText(status) {
    const map = { open: '报名中', upcoming: '即将开始', closed: '已结束' };
    return map[status] || status;
}

function daysUntil(dateStr) {
    const now = new Date();
    const target = new Date(dateStr);
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

// ===== 渲染函数 =====
function renderStats(filteredCities) {
    const totalRecruits = filteredCities.reduce((sum, c) => sum + c.totalRecruits, 0);
    const totalPositions = filteredCities.reduce((sum, c) => sum + c.positions, 0);
    const openCount = filteredCities.filter(c => c.status === 'open').length;

    const now = new Date();
    const deadlineCount = filteredCities.filter(c => {
        if (c.status !== 'open') return false;
        const days = daysUntil(c.registrationEnd);
        return days >= 0 && days <= 7;
    }).length;

    animateValue('statTotal', totalRecruits);
    animateValue('statPositions', totalPositions);
    animateValue('statOpen', openCount);
    animateValue('statDeadline', deadlineCount);
}

function animateValue(elementId, target) {
    const el = document.getElementById(elementId);
    const current = parseInt(el.textContent) || 0;
    if (current === target) {
        el.textContent = target.toLocaleString();
        return;
    }

    const duration = 400;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(current + (target - current) * eased);
        el.textContent = value.toLocaleString();
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

function renderCards(cities) {
    const grid = document.getElementById('cardsGrid');
    const empty = document.getElementById('emptyState');

    if (cities.length === 0) {
        grid.innerHTML = '';
        empty.style.display = 'block';
        return;
    }

    empty.style.display = 'none';

    grid.innerHTML = cities.map(city => {
        const daysRemain = daysUntil(city.registrationEnd);
        const deadlineText = city.status === 'open'
            ? (daysRemain > 0 ? `剩余${daysRemain}天` : '今日截止')
            : (city.status === 'upcoming' ? `${daysUntil(city.registrationStart)}天后开始` : '已截止');

        return `
        <div class="city-card glass" data-id="${city.id}" onclick="openDetail('${city.id}')">
            <div class="card-header">
                <div class="city-info">
                    <h3>${city.name}</h3>
                    <span class="city-en">${city.nameEn}</span>
                </div>
                <span class="status-badge ${city.status}">${getStatusText(city.status)}</span>
            </div>
            <div class="card-body">
                <div class="card-metric">
                    <span class="metric-label">招录人数</span>
                    <span class="metric-value">${city.totalRecruits} 人</span>
                </div>
                <div class="card-metric">
                    <span class="metric-label">岗位数量</span>
                    <span class="metric-value">${city.positions} 个</span>
                </div>
                <div class="card-metric">
                    <span class="metric-label">报名时间</span>
                    <span class="metric-value">${formatDate(city.registrationStart)}</span>
                </div>
                <div class="card-metric">
                    <span class="metric-label">考试时间</span>
                    <span class="metric-value">${formatDate(city.examDate)}</span>
                </div>
            </div>
            <div class="card-footer">
                <span class="card-departments">${city.departments.slice(0, 3).join(' · ')}</span>
                <div class="card-arrow">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                </div>
            </div>
        </div>`;
    }).join('');
}

function openDetail(cityId) {
    const city = citiesData.find(c => c.id === cityId);
    if (!city) return;

    const modalOverlay = document.getElementById('modalOverlay');
    const modalBody = document.getElementById('modalBody');

    const daysRemain = daysUntil(city.registrationEnd);
    const deadlineHighlight = city.status === 'open' && daysRemain >= 0 && daysRemain <= 5;

    modalBody.innerHTML = `
        <h2 class="modal-city-name">${city.name}</h2>
        <p class="modal-city-en">${city.nameEn} · 2026年公务员招录</p>
        <div class="modal-detail-grid">
            <div class="modal-detail-item">
                <div class="detail-label">招录总人数</div>
                <div class="detail-value">${city.totalRecruits} 人</div>
            </div>
            <div class="modal-detail-item">
                <div class="detail-label">岗位数量</div>
                <div class="detail-value">${city.positions} 个</div>
            </div>
            <div class="modal-detail-item">
                <div class="detail-label">报名时间</div>
                <div class="detail-value">${formatDate(city.registrationStart)} — ${formatDate(city.registrationEnd)}</div>
            </div>
            <div class="modal-detail-item">
                <div class="detail-label">考试时间</div>
                <div class="detail-value">${formatDate(city.examDate)}</div>
            </div>
            <div class="modal-detail-item">
                <div class="detail-label">学历要求</div>
                <div class="detail-value">${city.education}</div>
            </div>
            <div class="modal-detail-item">
                <div class="detail-label">报名状态</div>
                <div class="detail-value" style="color: ${city.status === 'open' ? 'var(--success)' : city.status === 'upcoming' ? 'var(--accent)' : 'var(--text-muted)'}">
                    ${getStatusText(city.status)}
                </div>
            </div>
        </div>
        <div class="modal-departments">
            <h4>招录部门</h4>
            <div class="dept-tags">
                ${city.departments.map(d => `<span class="dept-tag">${d}</span>`).join('')}
            </div>
            <h4>热门岗位</h4>
            <div class="dept-tags">
                ${city.hotPositions.map(p => `<span class="dept-tag" style="background: rgba(56,161,105,0.08); color: var(--success);">${p}</span>`).join('')}
            </div>
        </div>
        ${deadlineHighlight ? `<div class="modal-note">⚠ 距离报名截止仅剩 <strong>${daysRemain}</strong> 天，请尽快完成报名！</div>` : ''}
        <div class="modal-note" style="${deadlineHighlight ? 'margin-top: 8px;' : ''} background: rgba(79,110,246,0.06); color: var(--accent);">
            💡 ${city.notes}
        </div>
    `;

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// ===== 筛选与搜索 =====
let currentFilter = 'all';
let currentSearch = '';

function applyFilters() {
    let filtered = citiesData;

    if (currentFilter !== 'all') {
        filtered = filtered.filter(c => c.status === currentFilter);
    }

    if (currentSearch.trim()) {
        const keyword = currentSearch.trim().toLowerCase();
        filtered = filtered.filter(c =>
            c.name.includes(keyword) ||
            c.departments.some(d => d.toLowerCase().includes(keyword)) ||
            c.hotPositions.some(p => p.toLowerCase().includes(keyword))
        );
    }

    renderCards(filtered);
    renderStats(filtered);
}

// ===== 事件绑定 =====
document.getElementById('searchInput').addEventListener('input', function(e) {
    currentSearch = e.target.value;
    applyFilters();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.status;
        applyFilters();
    });
});

document.getElementById('refreshBtn').addEventListener('click', function() {
    const btn = this;
    btn.classList.add('spinning');

    // 模拟刷新延迟
    setTimeout(() => {
        updateTimestamp();
        applyFilters();
        btn.classList.remove('spinning');
    }, 800);
});

document.getElementById('modalClose').addEventListener('click', closeModal);

document.getElementById('modalOverlay').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeModal();
});

// ===== 时间戳更新 =====
function updateTimestamp() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('updateTime').textContent = timeStr;
}

// ===== 模拟实时更新 =====
function simulateRealtimeUpdate() {
    updateTimestamp();

    // 随机微调某个城市的数据来模拟实时更新
    const randomCity = citiesData[Math.floor(Math.random() * citiesData.length)];
    const oldRecruits = randomCity.totalRecruits;

    // 有 30% 概率触发数据变化
    if (Math.random() < 0.3) {
        const delta = Math.floor(Math.random() * 5) + 1;
        randomCity.totalRecruits += (Math.random() > 0.5 ? delta : -delta);
        randomCity.totalRecruits = Math.max(50, randomCity.totalRecruits);

        // 如果筛选条件匹配当前视图则刷新
        applyFilters();
    }
}

// ===== 初始化 =====
function init() {
    updateTimestamp();
    applyFilters();

    // 每 30 秒模拟一次实时数据更新
    setInterval(simulateRealtimeUpdate, 30000);
}

init();
