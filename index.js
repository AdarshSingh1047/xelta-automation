const { Builder, Browser, By, Key, until, Actions } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function runAutomation() {
    let options = new chrome.Options();
    // options.addArguments('--headless=new');

    let driver = await new Builder()
        .forBrowser(Bro wser.CHROME)
        .setChromeOptions(options)
        .build();

    const credentials = {
        email: 'matchbestsoftware1023@gmail.com',
        password: 'Mariya@321#'
    };

    const targetModelUrl = 'https://xelta.ai/dashboard/models/image_generation/gemini-3-pro-image-workflow';
    const generateButtonXpath = '/html/body/div[2]/div/main/div/div[3]/div/div/div/div[2]/div[1]/div[2]/button';
    const promptText = 'A futuristic city with flying cars and neon lights, high resolution, 8k';

    async function humanClick(locator) {
        console.log(`Moving mouse to element (${locator.toString()}) and clicking...`);
        const element = await driver.wait(until.elementLocated(locator), 10000);
        await driver.executeScript("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", element);
        await driver.sleep(1000); // Wait for smooth scroll and animations
        const freshElement = await driver.findElement(locator); // Re-find to avoid stale
        await driver.actions({ bridge: true }).move({ origin: freshElement }).press().release().perform();
    }

    try {
        console.log('Navigating to https://xelta.ai...');
        await driver.get('https://xelta.ai');

        // Login Flow
        console.log('Waiting for Log In button...');
        const loginBtnLocator = By.xpath("//button[contains(text(), 'Log In / Sign Up')]");
        await humanClick(loginBtnLocator);

        // Wait for modal to fully appear and stabilize
        await driver.sleep(4000);

        console.log('Entering credentials...');
        const emailInputLocator = By.id('login-email');
        const emailInput = await driver.wait(until.elementLocated(emailInputLocator), 10000);
        await driver.wait(until.elementIsVisible(emailInput), 5000);
        
        await driver.actions({ bridge: true })
            .move({ origin: await driver.findElement(emailInputLocator) })
            .click()
            .sendKeys(credentials.email)
            .perform();

        const passwordInputLocator = By.id('login-password');
        await driver.actions({ bridge: true })
            .move({ origin: await driver.findElement(passwordInputLocator) })
            .click()
            .sendKeys(credentials.password)
            .perform();

        console.log('Submitting login form...');
        const submitBtnLocator = By.css('button[type="submit"]');
        await humanClick(submitBtnLocator);

        // Wait for login to settle
        await driver.wait(until.urlContains('/dashboard'), 15000);
        console.log('Login successful.');

        // Navigate to the model page via click on dashboard
        console.log('Navigating to model page via dashboard click...');
        const modelCardXpath = '/html/body/div[2]/div/main/div/div[3]/div/div[2]/div/div[2]/div[3]/div[1]/a/div[3]/div/img';
        const modelCardLocator = By.xpath(modelCardXpath);
        await humanClick(modelCardLocator);

        // Wait for the model page to load
        await driver.wait(until.urlContains('gemini-3-pro-image-workflow'), 15000);
        console.log('Model page loaded.');

        // Wait for the prompt input
        console.log('Looking for prompt input...');
        const promptSelector = By.css('textarea, [placeholder*="prompt"]');
        const promptInput = await driver.wait(until.elementLocated(promptSelector), 15000).catch(() => null);
        
        if (promptInput) {
            console.log('Entering prompt with mouse movement...');
            await driver.wait(until.elementIsVisible(promptInput), 5000);
            await driver.actions({ bridge: true })
                .move({ origin: await driver.findElement(promptSelector) })
                .click()
                .perform();
            await (await driver.findElement(promptSelector)).clear();
            await (await driver.findElement(promptSelector)).sendKeys(promptText);
        }

        // Click the generate button using mouse movement
        console.log('Clicking generate button with mouse movement...');
        const generateBtnLocator = By.xpath(generateButtonXpath);
        await humanClick(generateBtnLocator);

        console.log('Generate button clicked. Waiting to observe results...');
        await driver.sleep(20000);

    } catch (error) {
        console.error('An error occurred during automation:', error);
    } finally {
        console.log('Closing the browser.');
        await driver.quit();
    }
}

runAutomation();
