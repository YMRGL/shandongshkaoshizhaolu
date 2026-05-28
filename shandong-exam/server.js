// 山东省公务员招录信息平台 - 后端服务
// 自动联网抓取官方公告数据，解析标题/日期/链接
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 3456;
const DATA_FILE = path.join(__dirname, 'data.json');
const HTML_FILE = path.join(__dirname, '山东公务员招录信息平台.html');
const SYNC_INTERVAL = 30 * 60 * 1000; // 30分钟同步一次

// ===== 官方信息源 =====
const OFFICIAL_SOURCES = {
    // 灯塔-党建在线 - 山东省公务员招录公告列表
    dtdjzx: {
        name: '灯塔-党建在线',
        baseUrl: 'https://www.dtdjzx.gov.cn',
        // 公告列表页
        listUrl: 'https://cms.dtdjzx.gov.cn/staticPage/dtsy/tzgg/',
        // 各城市党建分站
        citySites: {
            jinan: 'https://jinan.dtdjzx.gov.cn',
            qingdao: 'http://zzb.qingdao.gov.cn/ztzl/gwykszl/tzgg',
            zibo: 'https://zb.dtdjzx.gov.cn',
            zaozhuang: 'https://zz.dtdjzx.gov.cn',
            dongying: 'http://www.dongyingdj.gov.cn',
            yantai: 'https://ytdangjian.yantai.gov.cn',
            weifang: 'http://www.wfzzb.gov.cn/html/gwyly',
            jining: 'http://jnswzzb.jiningdq.cn',
            taian: 'http://www.dtts.gov.cn',
            weihai: 'https://wh.dtdjzx.gov.cn',
            rizhao: 'http://www.rzzzb.gov.cn',
            linyi: 'https://linyi.dtdjzx.gov.cn',
            dezhou: 'https://dz.dtdjzx.gov.cn',
            liaocheng: 'http://www.lczgw.gov.cn',
            binzhou: 'http://www.bzzzb.gov.cn',
            heze: 'http://www.hezedj.gov.cn'
        }
    },
    // 山东人事考试信息网
    rsks: {
        name: '山东人事考试信息网',
        url: 'http://hrss.shandong.gov.cn/rsks'
    },
    // 山东省人社厅
    hrss: {
        name: '山东省人社厅',
        url: 'http://hrss.shandong.gov.cn'
    }
};

// ===== 地市名称映射 =====
const CITY_NAMES = {
    jinan: '济南市', qingdao: '青岛市', zibo: '淄博市', zaozhuang: '枣庄市',
    dongying: '东营市', yantai: '烟台市', weifang: '潍坊市', jining: '济宁市',
    taian: '泰安市', weihai: '威海市', rizhao: '日照市', linyi: '临沂市',
    dezhou: '德州市', liaocheng: '聊城市', binzhou: '滨州市', heze: '菏泽市'
};

const CITY_NAMES_EN = {
    jinan: 'Jinan', qingdao: 'Qingdao', zibo: 'Zibo', zaozhuang: 'Zaozhuang',
    dongying: 'Dongying', yantai: 'Yantai', weifang: 'Weifang', jining: 'Jining',
    taian: "Tai'an", weihai: 'Weihai', rizhao: 'Rizhao', linyi: 'Linyi',
    dezhou: 'Dezhou', liaocheng: 'Liaocheng', binzhou: 'Binzhou', heze: 'Heze'
};

// ===== HTTP 请求工具 =====
function fetchUrl(url, timeoutMs) {
    return new Promise(function(resolve, reject) {
        var client = url.startsWith('https') ? https : http;
        var req = client.get(url, {
            timeout: timeoutMs || 15000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'zh-CN,zh;q=0.9'
            }
        }, function(res) {
            // 处理重定向
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                fetchUrl(res.headers.location, timeoutMs).then(resolve).catch(reject);
                return;
            }
            if (res.statusCode !== 200) {
                reject(new Error('HTTP ' + res.statusCode));
                return;
            }
            var chunks = [];
            res.on('data', function(c) { chunks.push(c); });
            res.on('end', function() {
                resolve(Buffer.concat(chunks).toString('utf-8'));
            });
            res.on('error', reject);
        });
        req.on('error', reject);
        req.on('timeout', function() { req.destroy(); reject(new Error('timeout')); });
    });
}

// ===== 从 HTML 中提取公告链接 =====
function parseAnnouncements(html, baseUrl) {
    var results = [];
    // 匹配 <a> 标签中的链接和文字
    var linkRegex = /<a[^>]*?href\s*=\s*["']([^"']*?)["'][^>]*?>([\s\S]*?)<\/a>/gi;
    var match;
    while ((match = linkRegex.exec(html)) !== null) {
        var href = match[1];
        var text = match[2].replace(/<[^>]*?>/g, '').replace(/\s+/g, ' ').trim();

        // 过滤：只保留与招录、考试、公告相关且有实际文字的链接
        var keywords = /招录|招考|公务员|考试|公告|补录|面试|体检|录用|报名|遴选|选调|事业单位|公开招聘/;
        if (!keywords.test(text) || text.length < 5 || text.length > 300) continue;

        // 补全相对URL
        if (href.startsWith('/')) {
            try {
                var u = new URL(baseUrl);
                href = u.protocol + '//' + u.host + href;
            } catch(e) {}
        } else if (!href.startsWith('http')) {
            href = baseUrl.replace(/\/$/, '') + '/' + href.replace(/^\//, '');
        }

        // 跳过外部链接
        if (!href.includes('dtdjzx') && !href.includes('shandong') && !href.includes('gov.cn')) continue;

        // 提取日期 - 先从文字提取，再从URL提取
        var dateMatch = text.match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})/);
        if (!dateMatch) {
            // 从URL中提取日期，如 /202605/t20260526_... 或 /20260526/
            dateMatch = href.match(/(\d{4})(\d{2})(\d{2})/);
        }
        var date = dateMatch ? dateMatch[1] + '-' +
            (dateMatch[2].length === 1 ? '0' : '') + dateMatch[2] + '-' +
            (dateMatch[3].length === 1 ? '0' : '') + dateMatch[3] : null;

        // 去重
        var exists = results.some(function(r) { return r.url === href; });
        if (!exists) {
            results.push({
                title: text,
                url: href,
                date: date
            });
        }
    }
    // 按日期倒序排列
    results.sort(function(a, b) {
        if (!a.date) return 1;
        if (!b.date) return -1;
        return b.date.localeCompare(a.date);
    });
    return results.slice(0, 30);
}

// ===== 抓取所有数据源 =====
async function syncAllSources() {
    console.log('[' + new Date().toISOString() + '] 开始抓取官方数据...\n');

    var allAnnouncements = [];
    var sourceStatus = [];

    // 1. 抓取灯塔-党建在线公告列表
    try {
        console.log('  [1/3] 抓取灯塔-党建在线...');
        var html = await fetchUrl(OFFICIAL_SOURCES.dtdjzx.listUrl, 15000);
        var list = parseAnnouncements(html, OFFICIAL_SOURCES.dtdjzx.listUrl);
        console.log('    -> 提取到 ' + list.length + ' 条公告');
        allAnnouncements = allAnnouncements.concat(list);
        sourceStatus.push({ source: '灯塔-党建在线', status: 'ok', count: list.length });
    } catch(e) {
        console.log('    -> 失败: ' + e.message);
        sourceStatus.push({ source: '灯塔-党建在线', status: 'error', error: e.message });
    }

    // 2. 抓取各城市党建分站
    var cityUpdates = {};
    var cityKeys = Object.keys(OFFICIAL_SOURCES.dtdjzx.citySites);

    console.log('  [2/3] 抓取各地市党建分站 (' + cityKeys.length + ' 个)...');
    for (var i = 0; i < cityKeys.length; i++) {
        var cid = cityKeys[i];
        var cityUrl = OFFICIAL_SOURCES.dtdjzx.citySites[cid];
        try {
            var cityHtml = await fetchUrl(cityUrl, 10000);
            var cityList = parseAnnouncements(cityHtml, cityUrl);
            cityUpdates[cid] = cityList.slice(0, 10);
            console.log('    -> ' + CITY_NAMES[cid] + ': ' + cityList.length + ' 条');
        } catch(e) {
            console.log('    -> ' + CITY_NAMES[cid] + ': 不可达 (' + e.message + ')');
        }
    }

    // 3. 抓取山东人事考试网
    try {
        console.log('  [3/3] 抓取山东人事考试网...');
        var rsksHtml = await fetchUrl(OFFICIAL_SOURCES.rsks.url, 15000);
        var rsksList = parseAnnouncements(rsksHtml, OFFICIAL_SOURCES.rsks.url);
        console.log('    -> 提取到 ' + rsksList.length + ' 条公告');
        allAnnouncements = allAnnouncements.concat(rsksList);
        sourceStatus.push({ source: '山东人事考试网', status: 'ok', count: rsksList.length });
    } catch(e) {
        console.log('    -> 失败: ' + e.message);
        sourceStatus.push({ source: '山东人事考试网', status: 'error', error: e.message });
    }

    // 分类：区分公务员招录、事业单位、补录等
    var civilService = allAnnouncements.filter(function(a) {
        return /公务员/.test(a.title);
    });
    var suppRecruitment = allAnnouncements.filter(function(a) {
        return /补录|补充录用/.test(a.title);
    });
    var publicInst = allAnnouncements.filter(function(a) {
        return /事业单位|事业编/.test(a.title);
    });
    var others = allAnnouncements.filter(function(a) {
        return !/公务员|补录|补充录用|事业单位|事业编/.test(a.title);
    });

    return {
        syncedAt: new Date().toISOString(),
        sourceStatus: sourceStatus,
        totalAnnouncements: allAnnouncements.length,
        civilService: civilService.slice(0, 15),
        suppRecruitment: suppRecruitment.slice(0, 10),
        publicInstitutions: publicInst.slice(0, 10),
        otherAnnouncements: others.slice(0, 10),
        cityUpdates: cityUpdates,
        citySiteUrls: OFFICIAL_SOURCES.dtdjzx.citySites
    };
}

// ===== 构建 API 返回数据 =====
function buildApiData(syncResult) {
    var cities = [];
    for (var cid in CITY_NAMES) {
        var cityAnnouncements = (syncResult && syncResult.cityUpdates && syncResult.cityUpdates[cid])
            ? syncResult.cityUpdates[cid] : [];
        cities.push({
            id: cid,
            name: CITY_NAMES[cid],
            nameEn: CITY_NAMES_EN[cid],
            officialUrl: OFFICIAL_SOURCES.dtdjzx.citySites[cid] || '',
            scrapedAnnouncements: cityAnnouncements
        });
    }

    return {
        lastSync: syncResult ? syncResult.syncedAt : null,
        sourceStatus: syncResult ? syncResult.sourceStatus : [],
        cities: cities,
        civilService: syncResult ? syncResult.civilService : [],
        suppRecruitment: syncResult ? syncResult.suppRecruitment : [],
        publicInstitutions: syncResult ? syncResult.publicInstitutions : [],
        mainSourceUrl: OFFICIAL_SOURCES.dtdjzx.listUrl,
        citySiteUrls: OFFICIAL_SOURCES.dtdjzx.citySites
    };
}

// ===== 缓存管理 =====
var cachedApiData = null;
var lastSyncTime = null;

async function refreshData() {
    try {
        var result = await syncAllSources();
        cachedApiData = buildApiData(result);
        lastSyncTime = new Date();
        // 写 JSON 到文件
        try {
            fs.writeFileSync(DATA_FILE, JSON.stringify({
                updated: lastSyncTime.toISOString(),
                data: cachedApiData
            }, null, 2));
        } catch(e) {}
        console.log('\n  同步完成，缓存已更新\n');
    } catch(e) {
        console.log('\n  同步失败: ' + e.message + '\n');
        // 尝试加载缓存文件
        try {
            if (fs.existsSync(DATA_FILE)) {
                var cached = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
                cachedApiData = cached.data;
                lastSyncTime = new Date(cached.updated);
                console.log('  已加载磁盘缓存 (' + cached.updated + ')\n');
            }
        } catch(e2) {}
    }
}

// ===== MIME 类型 =====
function getMimeType(fp) {
    var ext = path.extname(fp).toLowerCase();
    var m = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
        '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
    return m[ext] || 'application/octet-stream';
}

// ===== HTTP 服务器 =====
var server = http.createServer(async function(req, res) {
    var reqUrl;
    try {
        reqUrl = new URL(req.url, 'http://localhost:' + PORT);
    } catch(e) {
        res.writeHead(400); res.end('Bad Request'); return;
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    // API: 获取完整数据
    if (reqUrl.pathname === '/api/data') {
        var data = cachedApiData || buildApiData(null);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.writeHead(200);
        res.end(JSON.stringify(data, null, 2));
        return;
    }

    // API: 手动触发同步
    if (reqUrl.pathname === '/api/sync') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.writeHead(200);
        res.end(JSON.stringify({ status: 'started', message: '同步已在后台启动' }));
        refreshData().catch(function(e) { console.log('手动同步失败: ' + e.message); });
        return;
    }

    // API: 健康检查
    if (reqUrl.pathname === '/api/health') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'ok', uptime: process.uptime(),
            lastSync: lastSyncTime ? lastSyncTime.toISOString() : null,
            hasData: !!cachedApiData
        }));
        return;
    }

    // 静态文件服务
    var filePath = reqUrl.pathname === '/' ? HTML_FILE : path.join(__dirname, reqUrl.pathname);

    // 安全：防止路径穿越
    var resolved = path.resolve(filePath);
    if (!resolved.startsWith(path.resolve(__dirname))) {
        res.writeHead(403); res.end('Forbidden'); return;
    }

    try {
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            var content = fs.readFileSync(filePath);
            res.setHeader('Content-Type', getMimeType(filePath));
            res.setHeader('Cache-Control', 'no-cache');
            res.writeHead(200);
            res.end(content);
        } else {
            res.writeHead(404); res.end('Not Found');
        }
    } catch(e) {
        res.writeHead(500); res.end('Internal Server Error');
    }
});

// ===== 启动 =====
server.listen(PORT, async function() {
    console.log('═══════════════════════════════════════════');
    console.log('  山东省公务员招录信息平台');
    console.log('  地址: http://localhost:' + PORT);
    console.log('  接口: http://localhost:' + PORT + '/api/data');
    console.log('  同步: http://localhost:' + PORT + '/api/sync');
    console.log('  间隔: ' + (SYNC_INTERVAL / 60000) + ' 分钟');
    console.log('═══════════════════════════════════════════\n');

    // 加载磁盘缓存
    try {
        if (fs.existsSync(DATA_FILE)) {
            var cached = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
            cachedApiData = cached.data;
            lastSyncTime = new Date(cached.updated);
            console.log('已加载磁盘缓存 (' + cached.updated + ')\n');
        }
    } catch(e) {}

    // 启动时抓取
    console.log('开始首次数据抓取...\n');
    await refreshData();

    // 定时同步
    setInterval(function() {
        console.log('\n[' + new Date().toISOString() + '] 定时同步触发');
        refreshData().catch(function(e) {
            console.log('定时同步失败: ' + e.message);
        });
    }, SYNC_INTERVAL);

    console.log('\n等待连接...\n');
});

process.on('SIGINT', function() {
    console.log('\n服务已停止');
    process.exit(0);
});
