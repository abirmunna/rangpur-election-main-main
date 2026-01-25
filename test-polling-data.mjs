import { getPollingInfoByUpazila } from './src/services/polling.service';

async function testPollingData() {
    console.log('Testing polling data fetch...\n');
    
    const data = await getPollingInfoByUpazila('rangpur', 'rangpur-sadar');
    
    console.log(`✅ Found ${data.length} polling centers`);
    console.log('');
    
    if (data.length > 0) {
        console.log('First polling center:');
        console.log('  Name:', data[0].name);
        console.log('  Map URL:', data[0].map);
        console.log('  Map exists?:', !!data[0].map);
        console.log('');
        
        data.forEach((center, idx) => {
            console.log(`${idx + 1}. ${center.name}`);
            console.log(`   Map: ${center.map ? '✅ Yes' : '❌ No'}`);
        });
    } else {
        console.log('❌ No polling centers found');
    }
}

testPollingData().catch(console.error);
