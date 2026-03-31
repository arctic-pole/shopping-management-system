const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
    try {
        console.log('Launching browser...');
        const browser = await puppeteer.launch({ 
            headless: 'new',
            executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
            defaultViewport: { width: 1280, height: 800 }
        });
        const page = await browser.newPage();
        
        console.log('Navigating to Home...');
        await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 1000));
        await page.screenshot({ path: path.join(__dirname, 'home.png') });
        console.log('Saved home.png');

        console.log('Navigating to Login...');
        await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 1000));
        await page.screenshot({ path: path.join(__dirname, 'login.png') });
        console.log('Saved login.png');

        // Login via API to ensure success
        console.log('Logging in via API...');
        await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle0' });
        await page.evaluate(async () => {
             const res = await fetch('http://localhost:5000/api/auth/login', {
                 method: 'POST',
                 headers: {'Content-Type': 'application/json'},
                 body: JSON.stringify({email: 'john@example.com', password: 'user123'})
             });
             const data = await res.json();
             if(data.success) {
                 localStorage.setItem('user', JSON.stringify(data.data));
             }
        });

        console.log('Adding product to cart via API...');
        await page.evaluate(async () => {
             const userStr = localStorage.getItem('user');
             if(userStr) {
                 const user = JSON.parse(userStr);
                 await fetch('http://localhost:5000/api/cart', {
                     method: 'POST',
                     headers: {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + user.token},
                     body: JSON.stringify({userId: user.userId, productId: 1, quantity: 1})
                 });
             }
        });

        console.log('Navigating to Cart...');
        await page.goto('http://localhost:5173/cart', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 1500));
        await page.screenshot({ path: path.join(__dirname, 'cart.png') });
        console.log('Saved cart.png');

        console.log('Navigating to Checkout...');
        await page.goto('http://localhost:5173/checkout', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 1500));
        
        console.log('Placing Order...');
        await page.waitForSelector('#btn-place-order', {visible: true, timeout: 5000}).catch(e => console.log('No place order button'));
        await page.click('#btn-place-order').catch(e => console.log('Could not click'));
        await new Promise(r => setTimeout(r, 2000));
        await page.screenshot({ path: path.join(__dirname, 'bill.png') });
        console.log('Saved bill.png');

        console.log('Navigating to ER Diagram...');
        await page.goto('file://' + path.resolve(__dirname, 'er_diagram.html'), { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 2000));
        await page.evaluate(() => {
            // Zoom in slightly on the SVG
            const svg = document.querySelector('svg');
            if(svg) {
                svg.style.transform = 'scale(1.2)';
                svg.style.transformOrigin = 'top left';
            }
        });
        await new Promise(r => setTimeout(r, 1000));
        await page.screenshot({ path: path.join(__dirname, 'er_diagram.png'), fullPage: true });
        console.log('Saved er_diagram.png');

        await browser.close();
        console.log('Done!');
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
})();
