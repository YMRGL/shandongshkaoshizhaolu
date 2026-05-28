// ===== 山东省公务员招录信息平台 =====
// Apple 风格玻璃质感 SPA + 服务端实时数据抓取
// 主页: 16地市卡片 → 点击 → 该城市专属详情页

var API_BASE = 'http://localhost:3456';
var syncStatus = { online: false, lastSync: null };
var currentPage = 'home';
var currentFilter = 'all';
var currentSearch = '';

// 从服务端获取的原始数据
var serverData = null;

// ===== 地市基础数据（服务端离线时的缓存） =====
var cityBaseData = {
    jinan:  { name:'济南市', nameEn:'Jinan',     edu:'本科及以上' },
    qingdao:{ name:'青岛市', nameEn:'Qingdao',    edu:'本科及以上' },
    zibo:   { name:'淄博市', nameEn:'Zibo',       edu:'本科及以上' },
    zaozhuang:{ name:'枣庄市', nameEn:'Zaozhuang', edu:'本科及以上' },
    dongying:{ name:'东营市', nameEn:'Dongying',  edu:'本科及以上' },
    yantai: { name:'烟台市', nameEn:'Yantai',     edu:'本科及以上' },
    weifang:{ name:'潍坊市', nameEn:'Weifang',    edu:'本科及以上' },
    jining: { name:'济宁市', nameEn:'Jining',     edu:'本科及以上' },
    taian:  { name:'泰安市', nameEn:"Tai'an",     edu:'本科及以上' },
    weihai: { name:'威海市', nameEn:'Weihai',     edu:'本科及以上' },
    rizhao: { name:'日照市', nameEn:'Rizhao',     edu:'本科及以上' },
    linyi:  { name:'临沂市', nameEn:'Linyi',      edu:'本科及以上' },
    dezhou: { name:'德州市', nameEn:'Dezhou',     edu:'本科及以上' },
    liaocheng:{ name:'聊城市', nameEn:'Liaocheng',edu:'本科及以上' },
    binzhou:{ name:'滨州市', nameEn:'Binzhou',    edu:'本科及以上' },
    heze:   { name:'菏泽市', nameEn:'Heze',       edu:'本科及以上' }
};

// 各城市官方招录公告链接（灯塔-党建在线各城市分站）
var cityOfficialUrls = {
    jinan:  'https://jinan.dtdjzx.gov.cn',
    qingdao:'http://zzb.qingdao.gov.cn/ztzl/gwykszl/tzgg',
    zibo:   'https://zb.dtdjzx.gov.cn',
    zaozhuang:'https://zz.dtdjzx.gov.cn',
    dongying:'http://www.dongyingdj.gov.cn',
    yantai: 'https://ytdangjian.yantai.gov.cn',
    weifang:'http://www.wfzzb.gov.cn/html/gwyly',
    jining: 'http://jnswzzb.jiningdq.cn',
    taian:  'http://www.dtts.gov.cn',
    weihai: 'https://wh.dtdjzx.gov.cn',
    rizhao: 'http://www.rzzzb.gov.cn',
    linyi:  'https://linyi.dtdjzx.gov.cn',
    dezhou: 'https://dz.dtdjzx.gov.cn',
    liaocheng:'http://www.lczgw.gov.cn',
    binzhou:'http://www.bzzzb.gov.cn',
    heze:   'http://www.hezedj.gov.cn'
};

// 当前活跃招录状态（根据官方公告动态更新）
// open=报名中, upcoming=即将开始, active=进行中(补录等)
var cityStatus = {
    jinan:'active', qingdao:'active', yantai:'active', weifang:'active',
    zibo:'active', zaozhuang:'active', dongying:'active', jining:'active',
    taian:'active', weihai:'active', rizhao:'active', linyi:'active',
    dezhou:'active', liaocheng:'active', binzhou:'active', heze:'active'
};

// 补录人数（2026年5月数据，从服务端更新）
var citySuppCount = {
    jinan:42, qingdao:45, yantai:38, weifang:27, zibo:20,
    zaozhuang:21, dongying:10, jining:27, taian:24, weihai:13,
    rizhao:7, linyi:25, dezhou:19, liaocheng:27, binzhou:14, heze:40
};

// ===== 工具函数 =====
function F(d)  { var a=new Date(d); return a.getFullYear()+'/'+(a.getMonth()+1)+'/'+a.getDate(); }
function Fcn(d){ var a=new Date(d); return a.getFullYear()+'年'+(a.getMonth()+1)+'月'+a.getDate()+'日'; }
function P(n)  { return n<10?'0'+n:''+n; }
function daysUntil(d){ return Math.ceil((new Date(d)-new Date())/86400000); }

function statusLabel(s) {
    if (s === 'open') return '报名中';
    if (s === 'upcoming') return '即将开始';
    if (s === 'active') return '进行中';
    return s;
}

// ===== 从服务端获取数据 =====
function fetchServerData() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', API_BASE + '/api/data', true);
    xhr.timeout = 10000;
    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                serverData = JSON.parse(xhr.responseText);
                syncStatus.online = true;
                syncStatus.lastSync = serverData.lastSync;

                // 用服务端数据更新本地缓存
                if (serverData.cities) {
                    serverData.cities.forEach(function(c) {
                        if (cityOfficialUrls[c.id]) {
                            cityOfficialUrls[c.id] = c.officialUrl || cityOfficialUrls[c.id];
                        }
                    });
                }

                updateSyncIndicator(true);
            } catch(e) {
                syncStatus.online = false;
                updateSyncIndicator(false);
            }
        } else {
            syncStatus.online = false;
            updateSyncIndicator(false);
        }
        renderHomePage();
    };
    xhr.onerror = function() {
        syncStatus.online = false;
        updateSyncIndicator(false);
        renderHomePage();
    };
    xhr.ontimeout = function() {
        syncStatus.online = false;
        updateSyncIndicator(false);
        renderHomePage();
    };
    xhr.send();
}

function updateSyncIndicator(online) {
    var dot = document.getElementById('syncDot');
    var label = document.getElementById('syncLabel');
    if (!dot || !label) return;
    if (online) {
        dot.style.background = '#30b158';
        dot.style.boxShadow = '0 0 6px rgba(48,177,88,0.5)';
        label.textContent = '已同步';
        label.style.color = '#30b158';
    } else {
        dot.style.background = '#f0a040';
        dot.style.boxShadow = '0 0 6px rgba(240,160,64,0.5)';
        label.textContent = '离线缓存';
        label.style.color = '#f0a040';
    }
}

// ===== 页面导航 =====
function navigateTo(page, cityId) {
    var homePage = document.getElementById('homePage');
    var detailPage = document.getElementById('detailPage');
    var footerEl = document.getElementById('footerEl');

    if (page === 'detail' && cityId) {
        homePage.classList.remove('active');
        detailPage.classList.add('active');
        footerEl.style.display = 'none';
        renderCityDetail(cityId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        currentPage = 'detail';
    } else {
        detailPage.classList.remove('active');
        homePage.classList.add('active');
        footerEl.style.display = '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        currentPage = 'home';
    }
}

// ===== 渲染首页 =====
function renderHomePage() {
    renderStats();
    renderCityCards();
    renderActiveAnnouncements();
    updateTimestamps();
}

// ===== 统计面板 =====
function renderStats() {
    var cities = getCityList();
    var totalSupp = cities.reduce(function(s, c) { return s + (citySuppCount[c.id] || 0); }, 0);
    var activeCount = cities.filter(function(c) {
        return c.status === 'open' || c.status === 'active';
    }).length;
    var upcomingCount = cities.filter(function(c) {
        return c.status === 'upcoming';
    }).length;

    animateVal('statTotal', totalSupp);
    animateVal('statPositions', 16);
    animateVal('statSupp', activeCount + upcomingCount);
    animateVal('statDeadline',
        (serverData && serverData.suppRecruitment) ? serverData.suppRecruitment.length : 0);
}

// ===== 获取城市列表（仅进行中） =====
function getCityList() {
    var list = [];
    for (var id in cityBaseData) {
        var base = cityBaseData[id];
        list.push({
            id: id,
            name: base.name,
            nameEn: base.nameEn,
            status: cityStatus[id] || 'active',
            suppCount: citySuppCount[id] || 0,
            edu: base.edu,
            officialUrl: cityOfficialUrls[id] || ''
        });
    }
    // 过滤：排除已结束
    list = list.filter(function(c) { return c.status !== 'closed'; });

    // 状态筛选
    if (currentFilter !== 'all') {
        list = list.filter(function(c) { return c.status === currentFilter; });
    }

    // 搜索
    if (currentSearch.trim()) {
        var kw = currentSearch.trim().toLowerCase();
        list = list.filter(function(c) {
            return c.name.indexOf(kw) !== -1 ||
                   (c.nameEn && c.nameEn.toLowerCase().indexOf(kw) !== -1);
        });
    }

    return list;
}

// ===== 渲染城市卡片 =====
function renderCityCards() {
    var grid = document.getElementById('cardsGrid');
    var cities = getCityList();

    grid.innerHTML = cities.map(function(c) {
        var suppCount = c.suppCount;
        return '<div class="city-card glass" onclick="navigateTo(\'detail\', \'' + c.id + '\')">' +
            '<div class="card-header">' +
                '<div class="city-info">' +
                    '<h3>' + c.name + '</h3>' +
                    '<span class="city-en">' + c.nameEn + '</span>' +
                '</div>' +
                '<span class="status-chip ' + c.status + '">' + statusLabel(c.status) + '</span>' +
            '</div>' +
            '<div class="card-body">' +
                '<div class="card-metric"><span class="label">补录人数</span><span class="value">' + suppCount + ' 人</span></div>' +
                '<div class="card-metric"><span class="label">当前阶段</span><span class="value">' + (c.status === 'active' ? '面试阶段' : statusLabel(c.status)) + '</span></div>' +
                '<div class="card-metric"><span class="label">学历要求</span><span class="value">' + c.edu + '</span></div>' +
                '<div class="card-metric"><span class="label">官方公告</span><span class="value" style="font-size:12px;">灯塔-党建在线</span></div>' +
            '</div>' +
            (suppCount > 0 ? '<div class="card-supp-tag"><span class="badge">补录</span><span class="info">2026年公务员补录 · 面试名单已公布</span></div>' : '') +
            '<div class="card-footer">' +
                '<span class="card-depts">点击查看该地区详细招录信息</span>' +
                '<div class="card-arrow">' +
                    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
                        '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>' +
                    '</svg>' +
                '</div>' +
            '</div>' +
        '</div>';
    }).join('');
}

// ===== 渲染活跃公告（从服务端抓取的真实数据） =====
function renderActiveAnnouncements() {
    var section = document.getElementById('activeSection');
    var grid = document.getElementById('activeGrid');
    if (!serverData) {
        section.style.display = 'none';
        return;
    }

    var announcements = [];
    if (serverData.suppRecruitment && serverData.suppRecruitment.length > 0) {
        announcements = serverData.suppRecruitment.slice(0, 6);
    } else if (serverData.civilService && serverData.civilService.length > 0) {
        announcements = serverData.civilService.slice(0, 6);
    }

    if (announcements.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    grid.innerHTML = announcements.map(function(a) {
        return '<div class="active-card glass" onclick="window.open(\'' + (a.url || '#') + '\', \'_blank\')">' +
            '<div class="active-card-header">' +
                '<span class="active-type">官方公告</span>' +
                (a.date ? '<span style="font-size:11px;color:#aeaeb2;">' + a.date + '</span>' : '') +
            '</div>' +
            '<h4 class="active-name">' + a.title + '</h4>' +
            '<div class="active-source">来源：灯塔-党建在线 · 点击查看原文</div>' +
        '</div>';
    }).join('');
}

// ===== 渲染城市详情页 =====
function renderCityDetail(cityId) {
    var c = cityBaseData[cityId];
    if (!c) return;

    var suppCount = citySuppCount[cityId] || 0;
    var status = cityStatus[cityId] || 'active';
    var officialUrl = cityOfficialUrls[cityId] || 'https://www.dtdjzx.gov.cn';

    // 从服务端数据获取该城市的抓取公告
    var cityAnnouncements = [];
    if (serverData && serverData.cities) {
        var sdCity = serverData.cities.find(function(sc) { return sc.id === cityId; });
        if (sdCity && sdCity.scrapedAnnouncements) {
            cityAnnouncements = sdCity.scrapedAnnouncements.slice(0, 10);
        }
    }

    var html = '';

    // 主卡片
    html += '<div class="detail-hero">';
    html += '<div class="detail-hero-header">';
    html += '<h2>' + c.name + '</h2>';
    html += '<span class="status-chip ' + status + '" style="font-size:13px;padding:6px 14px;">' + statusLabel(status) + '</span>';
    html += '</div>';
    html += '<p class="subtitle">' + c.nameEn + ' · 2026年公务员补录 · ' + (suppCount > 0 ? '补录' + suppCount + '人' : '') + ' · 当前阶段：面试</p>';
    html += '<div class="detail-stats-row">';
    html += '<div class="detail-stat"><span class="ds-val">' + suppCount + '</span><span class="ds-label">补录人数</span></div>';
    html += '<div class="detail-stat"><span class="ds-val">面试阶段</span><span class="ds-label">当前阶段</span></div>';
    html += '<div class="detail-stat"><span class="ds-val">' + c.edu + '</span><span class="ds-label">学历要求</span></div>';
    html += '</div></div>';

    // 关键时间线
    html += '<div class="detail-section">';
    html += '<h3>&#128197; 2026年公务员补录时间线</h3>';
    html += '<p class="sec-desc">山东省2026年度公务员补充录用工作安排</p>';
    html += '<div class="table-wrap"><table class="job-table">';
    html += '<thead><tr><th>阶段</th><th>时间</th><th>说明</th></tr></thead>';
    html += '<tbody>';
    html += '<tr><td style="font-weight:600;">补录报名</td><td>2026年5月13日 — 5月14日</td><td>已结束</td></tr>';
    html += '<tr><td style="font-weight:600;">资格审查</td><td>2026年5月15日 — 5月18日</td><td>已结束</td></tr>';
    html += '<tr><td style="font-weight:600;color:#30b158;">面试名单公布</td><td style="font-weight:600;">2026年5月22日</td><td><span style="color:#30b158;font-weight:600;">已完成</span></td></tr>';
    html += '<tr><td style="font-weight:600;color:#f0a040;">面试</td><td style="font-weight:600;">详见面试通知单</td><td><span style="color:#f0a040;font-weight:600;">即将进行</span></td></tr>';
    html += '<tr><td style="font-weight:600;">体检考察</td><td>面试后另行通知</td><td>待进行</td></tr>';
    html += '</tbody></table></div>';
    html += '<div class="detail-alert warning" style="margin-top:14px;">' +
        '&#9888;&#65039; 面试时间地点以面试通知单为准。综合成绩 = 笔试成绩×40% + 面试成绩×60%。请密切关注' + c.name + '党建在线公告。' +
        '</div></div>';

    // 官方公告链接
    html += '<div class="detail-section">';
    html += '<h3>&#128279; 官方公告链接</h3>';
    html += '<p class="sec-desc">以下为' + c.name + '公务员招录官方信息发布渠道</p>';

    html += '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;">';
    html += '<a href="' + officialUrl + '" target="_blank" class="pos-link" style="text-decoration:none;">' +
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>' +
        c.name + '党建在线</a>';
    html += '<a href="https://cms.dtdjzx.gov.cn/staticPage/dtsy/tzgg/20260511/2920217.html" target="_blank" class="pos-link" style="text-decoration:none;background:#30b158;">' +
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>' +
        '补录面试公告</a>';
    html += '<a href="https://www.dtdjzx.gov.cn" target="_blank" class="pos-link" style="text-decoration:none;background:#6e6e73;">' +
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>' +
        '灯塔-党建在线</a>';
    html += '</div>';

    // 显示该城市抓取到的公告（如果有）
    if (cityAnnouncements.length > 0) {
        html += '<h4 style="font-size:14px;font-weight:600;margin-bottom:10px;color:#1d1d1f;">最新抓取公告</h4>';
        html += '<div style="max-height:300px;overflow-y:auto;">';
        cityAnnouncements.forEach(function(a) {
            html += '<div style="padding:10px 0;border-bottom:1px solid rgba(0,0,0,0.04);">';
            html += '<a href="' + a.url + '" target="_blank" style="color:#3b6cf4;text-decoration:none;font-size:13px;font-weight:500;">' + a.title + '</a>';
            if (a.date) {
                html += '<span style="color:#aeaeb2;font-size:11px;margin-left:10px;">' + a.date + '</span>';
            }
            html += '</div>';
        });
        html += '</div>';
    } else {
        html += '<div class="detail-alert info">' +
            '&#128161; ' + c.name + '的具体招录岗位、报名条件等详细信息，请点击上方链接查看官方公告。目前补录面试名单已于5月22日公布，面试时间详见面试通知单。' +
            '</div>';
    }

    html += '</div>';

    // 重要注意事项
    html += '<div class="detail-section">';
    html += '<h3>&#128161; 重要提示</h3>';
    html += '<ul style="font-size:13px;color:#6e6e73;line-height:2;padding-left:18px;">';
    html += '<li>具体岗位要求以' + c.name + '官方发布的职位表为准</li>';
    html += '<li>面试时间、地点详见面试通知单，请保持通讯畅通</li>';
    html += '<li>综合成绩 = 笔试成绩×40% + 面试成绩×60%</li>';
    html += '<li>报名前请仔细阅读招录公告及报考指南</li>';
    html += '<li>如有疑问请咨询' + c.name + '人力资源和社会保障局</li>';
    html += '<li>信息仅供参考，以灯塔-党建在线及各地市官方公告为准</li>';
    html += '</ul></div>';

    document.getElementById('detailContent').innerHTML = html;
}

// ===== 动画计数器 =====
function animateVal(id, target) {
    var el = document.getElementById(id);
    if (!el) return;
    var cur = parseInt(el.textContent) || 0;
    if (cur === target) { el.textContent = target.toLocaleString(); return; }
    var startTime = performance.now();
    function tick(now) {
        var p = Math.min((now - startTime) / 380, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(cur + (target - cur) * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

// ===== 时间戳 =====
function updateTimestamps() {
    var d = new Date();
    var ts = d.getFullYear() + '/' + P(d.getMonth()+1) + '/' + P(d.getDate()) + ' ' +
             P(d.getHours()) + ':' + P(d.getMinutes()) + ':' + P(d.getSeconds());
    var ut = document.getElementById('updateTime');
    if (ut) ut.textContent = ts;

    var lr = document.getElementById('lastRefresh');
    if (lr) {
        if (syncStatus.lastSync) {
            var st = new Date(syncStatus.lastSync);
            lr.textContent = st.getFullYear() + '/' + P(st.getMonth()+1) + '/' +
                           P(st.getDate()) + ' ' + P(st.getHours()) + ':' + P(st.getMinutes());
        } else {
            lr.textContent = ts + ' (本地缓存)';
        }
    }
}

// ===== 手动刷新 =====
function manualRefresh() {
    var btn = document.getElementById('refreshBtn');
    btn.classList.add('spinning');
    updateTimestamps();
    fetchServerData();
    setTimeout(function() { btn.classList.remove('spinning'); }, 900);
}

// ===== 事件绑定 =====
document.getElementById('searchInput').addEventListener('input', function(e) {
    currentSearch = e.target.value;
    renderCityCards();
});

document.querySelectorAll('.filter-tag').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-tag').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-status');
        renderCityCards();
    });
});

document.getElementById('backBtn').addEventListener('click', function() {
    navigateTo('home');
});

document.getElementById('logoEl').addEventListener('click', function() {
    if (currentPage === 'detail') navigateTo('home');
});

document.getElementById('refreshBtn').addEventListener('click', manualRefresh);

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && currentPage === 'detail') navigateTo('home');
});

// ===== 初始化 =====
updateTimestamps();
fetchServerData();
setInterval(updateTimestamps, 1000);
setInterval(fetchServerData, 300000);
