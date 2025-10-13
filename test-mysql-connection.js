// MySQL连接测试脚本
const mysql = require('mysql2/promise');

async function testConnection() {
    const config = {
        host: '106.54.60.14',
        port: 3306,
        user: 'aioksite',
        password: 'aioksiteppwwdd',
        database: 'aioksite',
        connectTimeout: 10000 // 10秒超时
    };

    console.log('正在连接到MySQL服务器...');
    console.log(`主机: ${config.host}:${config.port}`);
    console.log(`数据库: ${config.database}`);
    console.log(`用户: ${config.user}`);
    console.log('');

    try {
        const connection = await mysql.createConnection(config);
        console.log('✅ 连接成功！');
        
        // 测试查询
        const [rows] = await connection.query('SHOW TABLES');
        console.log('');
        console.log('📋 数据库中的表：');
        if (rows.length === 0) {
            console.log('  (暂无表)');
        } else {
            rows.forEach(row => {
                console.log('  -', Object.values(row)[0]);
            });
        }
        
        await connection.end();
    } catch (error) {
        console.error('❌ 连接失败！');
        console.error('错误类型:', error.code);
        console.error('错误信息:', error.message);
        console.error('');
        console.error('可能的原因：');
        console.error('1. 腾讯云安全组未开放3306端口');
        console.error('2. MySQL未配置远程访问');
        console.error('3. 防火墙阻止连接');
        console.error('4. IP地址或端口不正确');
    }
}

testConnection();


