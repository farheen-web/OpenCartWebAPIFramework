import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";


export class LoginPage extends BasePage {

    //private Locators: 
    private readonly emailId: Locator;
    private readonly password: Locator;
    private readonly loginBtn: Locator;
    private readonly forgottenPasswordLink: Locator;
     readonly logo: Locator;
    private readonly loginErrorMessage: Locator;

    //const... of the class: init the locators
    constructor(page: Page) {
        super(page);
        this.emailId = page.getByRole('textbox', { name: 'E-Mail Address' });
        this.password = page.getByRole('textbox', { name: 'Password' });
        this.loginBtn = page.getByRole('button', { name: 'Login' });
        this.forgottenPasswordLink = page.getByRole('link', { name: 'Forgotten Password' }).first();
        this.logo = page.getByAltText('naveenopencart');
        this.loginErrorMessage = page.locator('.alert.alert-danger.alert-dismissible');
    };

    //public page actions(methods)/behaviour
    async goToLoginPage(): Promise<void> {
        await this.page.goto('opencart/index.php?route=account/login');
    }

    async getLoginPageTitle(): Promise<string> {
        return await this.page.title();
    }

    async isForgotPwdLinkExist(): Promise<boolean> {
        return await this.forgottenPasswordLink.isVisible();
    }

    async doLogin(MyUSERNAME: string, MyPASSWORD: string): Promise<void> {
        //console.log(`user creds: ${MyUSERNAME} - ${MyPASSWORD}`);
        await this.emailId.fill(MyUSERNAME);
        await this.password.fill(MyPASSWORD);
        await this.loginBtn.click();
        //await this.page.waitForURL('https://naveenautomationlabs.com/opencart/index.php?route=account/account');
    }

    async isInvalidLoginErrorDisplayed(): Promise<boolean> {
        return await this.loginErrorMessage.isVisible();
    }


}



