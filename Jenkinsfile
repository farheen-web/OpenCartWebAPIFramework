
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-24'
        maven 'Maven-3.9'
        jdk 'JDK-17'
        allure 'Allure'
    }

    parameters {
        choice(
            name: 'ENVIRONMENT',
            choices: ['QA', 'dev', 'stage', 'Prod'],
            description: 'Select environment'
        )
        choice(
            name: 'BROWSER',
            choices: ['chromium'],
            description: 'Select browser'
        )
        choice(
            name: 'TEST_SUITE',
            choices: ['all', 'smoke', 'regression', 'api-smoke'],
            description: 'Select test suite'
        )
    }

    environment {
        SLACK_CHANNEL = '#general'
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '20'))
        disableConcurrentBuilds()
    }

    stages {

        // ==================================================
        // 1. VERIFY WINDOWS ENVIRONMENT
        // ==================================================

        stage('Verify Windows Environment') {
            steps {
                bat 'echo Jenkins is running on Windows'
                bat 'java -version'
                bat 'mvn -version'
                bat 'node --version'
                bat 'npm --version'
            }
        }

        // ==================================================
        // 2. BUILD DEVELOPMENT APPLICATION
        // Separate Java/Maven repository
        // ==================================================

        stage('Build & Unit Tests') {
            steps {
                dir('dev-app') {
                    git branch: 'master',
                        url: 'https://github.com/jglick/simple-maven-project-with-tests.git'

                    // TEMPORARY: Allows downstream stages to execute
                    // even when sample Maven tests fail.
                    bat 'mvn clean install -Dmaven.test.failure.ignore=true'
                }
            }

            post {
                always {
                    junit(
                        testResults: 'dev-app/target/surefire-reports/*.xml',
                        allowEmptyResults: true
                    )
                }
            }
        }

        // ==================================================
        // 3. CHECKOUT QA AUTOMATION PROJECT
        // Separate Playwright repository
        // ==================================================

        stage('Install Dependencies') {
            steps {
                dir('qa-tests') {
                    git branch: 'main',
                        url: 'https://github.com/farheen-web/OpenCartWebAPIFramework.git'

                    bat 'npm ci'

                    // Windows agent: no Linux --with-deps installation
                    bat 'npx playwright install chromium'
                }
            }
        }

        // ==================================================
        // 4. DEPLOY DEV
        // PLACEHOLDER: NOT AN ACTUAL DEPLOYMENT
        // ==================================================

        stage('Deploy to DEV') {
            steps {
                echo 'Deploying application to DEV...'
                echo 'DEV deployment placeholder completed.'
            }
        }

        // ==================================================
        // 5. DEV SANITY TESTS
        // ==================================================

        stage('DEV - Sanity Tests') {
            steps {
                dir('qa-tests') {

                    bat '''
                    if exist allure-results rmdir /s /q allure-results
                    if exist reports rmdir /s /q reports
                    if exist reporting-labs rmdir /s /q reporting-labs
                    '''

                    withCredentials([
                        usernamePassword(
                            credentialsId: 'dev-credentials',
                            usernameVariable: 'USERNAME',
                            passwordVariable: 'PASSWORD',
                            bat '''
                                set "CI=true"
                                set "ENV=dev"
                                set "GRANT_TYPE=client_credentials"

                                npx playwright test --project=chromium --grep "@smoke"
                            '''
                        ),
                        string(
                            credentialsId: 'api-token',
                            variable: 'API_TOKEN'
                        ),
                        string(
                            credentialsId: 'oauth-client-id',
                            variable: 'OAUTH_CLIENT_ID'
                        ),
                        string(
                            credentialsId: 'oauth-client-secret',
                            variable: 'OAUTH_CLIENT_SECRET'
                        ),
                        string(
                            credentialsId: 'dev-base-url',
                            variable: 'BASE_URL'
                        ),
                        string(
                            credentialsId: 'api-base-url',
                            variable: 'API_BASE_URL'
                        )
                    ]) {
                        bat '''
                            set "ENV=dev"
                            set "GRANT_TYPE=client_credentials"

                            npx playwright test --project=chromium --grep "@smoke"
                        '''
                    }
                }
            }

            post {
                always {
                    script {
                        bat '''
                        if not exist reports-dev mkdir reports-dev

                        if exist qa-tests\\reports\\html-report (
                            if not exist reports-dev\\html mkdir reports-dev\\html
                            xcopy qa-tests\\reports\\html-report reports-dev\\html /E /I /Y
                        ) else (
                            echo DEV HTML report not found
                        )
                        '''

                        if (fileExists('qa-tests/allure-results')) {
                            allure([
                                includeProperties: false,
                                jdk: '',
                                results: [[path: 'qa-tests/allure-results']]
                            ])
                        } else {
                            echo 'DEV Allure results not found'
                        }
                    }

                    publishHTML(target: [
                        reportName: 'DEV Sanity - Playwright HTML',
                        reportDir: 'reports-dev/html',
                        reportFiles: 'index.html',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
            }
        }

        // ==================================================
        // 6. DEPLOY QA
        // PLACEHOLDER: NOT AN ACTUAL DEPLOYMENT
        // ==================================================

        stage('Deploy to QA') {
            steps {
                echo 'Deploying application to QA...'
                echo 'QA deployment placeholder completed.'
            }
        }

        // ==================================================
        // 7. QA REGRESSION TESTS
        // ==================================================

        stage('QA - Regression Tests') {
            steps {
                dir('qa-tests') {

                    bat '''
                    if exist allure-results rmdir /s /q allure-results
                    if exist reports rmdir /s /q reports
                    if exist reporting-labs rmdir /s /q reporting-labs
                    '''

                    withCredentials([
                        usernamePassword(
                            credentialsId: 'qa-credentials',
                            usernameVariable: 'USERNAME',
                            passwordVariable: 'PASSWORD',
                            bat '''
                                set "CI=true"
                                set "ENV=qa"
                                set "GRANT_TYPE=client_credentials"

                                npx playwright test --project=chromium
                            '''
                        ),
                        string(
                            credentialsId: 'api-token',
                            variable: 'API_TOKEN'
                        ),
                        string(
                            credentialsId: 'oauth-client-id',
                            variable: 'OAUTH_CLIENT_ID'
                        ),
                        string(
                            credentialsId: 'oauth-client-secret',
                            variable: 'OAUTH_CLIENT_SECRET'
                        ),
                        string(
                            credentialsId: 'qa-base-url',
                            variable: 'BASE_URL'
                        ),
                        string(
                            credentialsId: 'api-base-url',
                            variable: 'API_BASE_URL'
                        )
                    ]) {
                        bat '''
                            set "ENV=qa"
                            set "GRANT_TYPE=client_credentials"

                            npx playwright test --project=chromium
                        '''
                    }
                }
            }

            post {
                always {
                    script {
                        bat '''
                        if not exist reports-qa mkdir reports-qa

                        if exist qa-tests\\reports\\html-report (
                            if not exist reports-qa\\html mkdir reports-qa\\html
                            xcopy qa-tests\\reports\\html-report reports-qa\\html /E /I /Y
                        ) else (
                            echo QA HTML report not found
                        )
                        '''

                        if (fileExists('qa-tests/allure-results')) {
                            allure([
                                includeProperties: false,
                                jdk: '',
                                results: [[path: 'qa-tests/allure-results']]
                            ])
                        } else {
                            echo 'QA Allure results not found'
                        }
                    }

                    publishHTML(target: [
                        reportName: 'QA Regression - Playwright HTML',
                        reportDir: 'reports-qa/html',
                        reportFiles: 'index.html',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
            }
        }

        // ==================================================
        // 8. DEPLOY STAGE
        // PLACEHOLDER: NOT AN ACTUAL DEPLOYMENT
        // ==================================================

        stage('Deploy to STAGE') {
            steps {
                echo 'Deploying application to STAGE...'
                echo 'STAGE deployment placeholder completed.'
            }
        }

        // ==================================================
        // 9. STAGE SANITY TESTS
        // ==================================================

        stage('STAGE - Sanity Tests') {
            steps {
                dir('qa-tests') {

                    bat '''
                    if exist allure-results rmdir /s /q allure-results
                    if exist reports rmdir /s /q reports
                    if exist reporting-labs rmdir /s /q reporting-labs
                    '''

                    withCredentials([
                        usernamePassword(
                            credentialsId: 'stage-credentials',
                            usernameVariable: 'USERNAME',
                            passwordVariable: 'PASSWORD'
                            bat '''
                                set "CI=true"
                                set "ENV=stage"
                                set "GRANT_TYPE=client_credentials"

                                npx playwright test --project=chromium --grep "@smoke"
                            '''
                        ),
                        string(
                            credentialsId: 'api-token',
                            variable: 'API_TOKEN'
                        ),
                        string(
                            credentialsId: 'oauth-client-id',
                            variable: 'OAUTH_CLIENT_ID'
                        ),
                        string(
                            credentialsId: 'oauth-client-secret',
                            variable: 'OAUTH_CLIENT_SECRET'
                        ),
                        string(
                            credentialsId: 'stage-base-url',
                            variable: 'BASE_URL'
                        ),
                        string(
                            credentialsId: 'api-base-url',
                            variable: 'API_BASE_URL'
                        )
                    ]) {
                        bat '''
                            set "ENV=stage"
                            set "GRANT_TYPE=client_credentials"

                            npx playwright test --project=chromium --grep "@smoke"
                        '''
                    }
                }
            }

            post {
                always {
                    script {
                        bat '''
                        if not exist reports-stage mkdir reports-stage

                        if exist qa-tests\\reports\\html-report (
                            if not exist reports-stage\\html mkdir reports-stage\\html
                            xcopy qa-tests\\reports\\html-report reports-stage\\html /E /I /Y
                        ) else (
                            echo STAGE HTML report not found
                        )
                        '''

                        if (fileExists('qa-tests/allure-results')) {
                            allure([
                                includeProperties: false,
                                jdk: '',
                                results: [[path: 'qa-tests/allure-results']]
                            ])
                        } else {
                            echo 'STAGE Allure results not found'
                        }
                    }

                    publishHTML(target: [
                        reportName: 'STAGE Sanity - Playwright HTML',
                        reportDir: 'reports-stage/html',
                        reportFiles: 'index.html',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
            }
        }

        // ==================================================
        // 10. PRODUCTION APPROVAL
        // ==================================================

        stage('Approval for PROD') {
            steps {
                input(
                    message: 'Approve deployment to PROD?',
                    ok: 'Yes, Deploy!',
                    submitter: 'admin,naveen'
                )
            }
        }

        // ==================================================
        // 11. DEPLOY PROD
        // PLACEHOLDER: NOT AN ACTUAL DEPLOYMENT
        // ==================================================

        stage('Deploy to PROD') {
            steps {
                echo 'Deploying application to PROD...'
                echo 'PROD deployment placeholder completed.'
            }
        }

        // ==================================================
        // 12. PRODUCTION SMOKE TESTS
        // ==================================================

        stage('PROD - Smoke Tests') {
            steps {
                dir('qa-tests') {

                    bat '''
                    if exist allure-results rmdir /s /q allure-results
                    if exist reports rmdir /s /q reports
                    if exist reporting-labs rmdir /s /q reporting-labs
                    '''

                    withCredentials([
                        usernamePassword(
                            credentialsId: 'prod-credentials',
                            usernameVariable: 'USERNAME',
                            passwordVariable: 'PASSWORD',
                            bat '''
                                set "CI=true"
                                set "ENV=prod"
                                set "GRANT_TYPE=client_credentials"

                                npx playwright test --project=chromium --grep "@smoke"
                            '''
                        ),
                        string(
                            credentialsId: 'api-token',
                            variable: 'API_TOKEN'
                        ),
                        string(
                            credentialsId: 'oauth-client-id',
                            variable: 'OAUTH_CLIENT_ID'
                        ),
                        string(
                            credentialsId: 'oauth-client-secret',
                            variable: 'OAUTH_CLIENT_SECRET'
                        ),
                        string(
                            credentialsId: 'prod-base-url',
                            variable: 'BASE_URL'
                        ),
                        string(
                            credentialsId: 'api-base-url',
                            variable: 'API_BASE_URL'
                        )
                    ]) {
                        bat '''
                            set "ENV=prod"
                            set "GRANT_TYPE=client_credentials"

                            npx playwright test --project=chromium --grep "@smoke"
                        '''
                    }
                }
            }

            post {
                always {
                    script {
                        bat '''
                        if not exist reports-prod mkdir reports-prod

                        if exist qa-tests\\reports\\html-report (
                            if not exist reports-prod\\html mkdir reports-prod\\html
                            xcopy qa-tests\\reports\\html-report reports-prod\\html /E /I /Y
                        ) else (
                            echo PROD HTML report not found
                        )
                        '''

                        if (fileExists('qa-tests/allure-results')) {
                            allure([
                                includeProperties: false,
                                jdk: '',
                                results: [[path: 'qa-tests/allure-results']]
                            ])
                        } else {
                            echo 'PROD Allure results not found'
                        }
                    }

                    publishHTML(target: [
                        reportName: 'PROD Smoke - Playwright HTML',
                        reportDir: 'reports-prod/html',
                        reportFiles: 'index.html',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
            }
        }
    }

    // ======================================================
    // GLOBAL POST: EMAIL + SLACK NOTIFICATIONS
    // ======================================================

    post {
        always {
            script {
                def buildStatus = currentBuild.currentResult
                def statusEmoji = buildStatus == 'SUCCESS' ? 'SUCCESS' : 'FAILED'
                def statusColor = buildStatus == 'SUCCESS' ? 'good' : 'danger'

                slackSend(
                    channel: env.SLACK_CHANNEL,
                    color: statusColor,
                    message: """
Playwright CI/CD Pipeline Report

Overall: ${statusEmoji}
Environment: ${params.ENVIRONMENT}
Branch: main
Build: #${env.BUILD_NUMBER}
Duration: ${currentBuild.durationString}

Jenkins Build: ${env.BUILD_URL}
Console Logs: ${env.BUILD_URL}console
"""
                )

                emailext(
                    to: 'naveenanimation20@gmail.com,training@naveenautomationlabs.com',
                    subject: "Playwright CI/CD Pipeline - ${statusEmoji} - Build #${env.BUILD_NUMBER}",
                    mimeType: 'text/html',
                    body: """
                    <html>
                    <body style="font-family: Arial, sans-serif;">
                        <h2>Playwright CI/CD Pipeline Report</h2>
                        <p><b>Status:</b> ${statusEmoji}</p>
                        <p><b>Environment:</b> ${params.ENVIRONMENT}</p>
                        <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
                        <p><b>Duration:</b> ${currentBuild.durationString}</p>
                        <p><a href="${env.BUILD_URL}">Open Jenkins Build</a></p>
                        <p><a href="${env.BUILD_URL}console">View Console Logs</a></p>
                    </body>
                    </html>
                    """
                )
            }
        }

        success {
            echo 'PIPELINE: SUCCESS'
        }

        failure {
            echo 'PIPELINE: FAILED'
        }
    }
}
