
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-24'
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
        GRANT_TYPE = 'client_credentials'
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '20'))
        disableConcurrentBuilds()
    }

    stages {

        // ================================================
        // 1. VERIFY WINDOWS ENVIRONMENT
        // ================================================

        stage('Verify Windows Environment') {
            steps {
                bat '''
                    echo Jenkins is running on Windows
                    node --version
                    npm --version
                '''
            }
        }

        // ================================================
        // 2. CHECKOUT PLAYWRIGHT AUTOMATION PROJECT
        // ================================================

        stage('Checkout QA Automation Project') {
            steps {
                dir('qa-tests') {
                    git branch: 'main',
                        url: 'https://github.com/farheen-web/OpenCartWebAPIFramework.git'
                }
            }
        }

        // ================================================
        // 3. INSTALL DEPENDENCIES
        // ================================================

        stage('Install Dependencies') {
            steps {
                dir('qa-tests') {
                    bat 'npm ci'
                }
            }
        }

        // ================================================
        // 4. INSTALL PLAYWRIGHT BROWSER
        // ================================================

        stage('Install Playwright Chromium') {
            steps {
                dir('qa-tests') {
                    bat 'npx playwright install chromium'
                }
            }
        }

        // ================================================
        // 5. DEPLOY TO SELECTED ENVIRONMENT
        // PLACEHOLDER ONLY
        // ================================================

        stage('Deploy to Selected Environment') {
            steps {
                script {
                    echo "Selected environment: ${params.ENVIRONMENT}"
                    echo 'Deployment is currently a placeholder.'
                    echo 'Add your actual deployment commands here.'
                }
            }
        }

        // ================================================
        // 6. PRODUCTION APPROVAL
        // ================================================

        stage('Approval for PROD') {
            when {
                expression {
                    params.ENVIRONMENT == 'Prod'
                }
            }

            steps {
                input(
                    message: 'Approve execution of production smoke tests?',
                    ok: 'Approve',
                    submitter: 'admin'
                )
            }
        }

        // ================================================
        // 7. RUN SELECTED PLAYWRIGHT TEST SUITE
        // ================================================

        stage('Run Playwright Tests') {
            steps {
                dir('qa-tests') {

                    script {
                        // Convert selected environment to lowercase.
                        def targetEnv = params.ENVIRONMENT.toLowerCase()

                        // Select environment-specific credentials.
                        def credentialId = "${targetEnv}-credentials"
                        def baseUrlCredentialId = "${targetEnv}-base-url"

                        // Select test command.
                        def testCommand =
                            "npx playwright test --project=${params.BROWSER}"

                        switch (params.TEST_SUITE) {

                            case 'smoke':
                                testCommand += ' --grep "@smoke"'
                                break

                            case 'regression':
                                testCommand += ' --grep "@regression"'
                                break

                            case 'api-smoke':
                                testCommand += ' --grep "@api-smoke"'
                                break

                            case 'all':
                                // Run all tests.
                                break
                        }

                        echo "Environment: ${targetEnv}"
                        echo "Browser: ${params.BROWSER}"
                        echo "Test suite: ${params.TEST_SUITE}"
                        echo "Command: ${testCommand}"

                        // Clean previous test reports.
                        bat '''
                            if exist playwright-report rmdir /s /q playwright-report
                            if exist test-results rmdir /s /q test-results
                            if exist allure-results rmdir /s /q allure-results
                        '''

                        // Inject Jenkins credentials.
                        withCredentials([

                            usernamePassword(
                                credentialsId: credentialId,
                                usernameVariable: 'USERNAME',
                                passwordVariable: 'PASSWORD'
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
                                credentialsId: baseUrlCredentialId,
                                variable: 'BASE_URL'
                            ),

                            string(
                                credentialsId: 'api-base-url',
                                variable: 'API_BASE_URL'
                            )

                        ]) {

                            withEnv([
                                "ENV=${targetEnv}",
                                "GRANT_TYPE=client_credentials",
                                "CI=true"
                            ]) {

                                bat """
                                    ${testCommand}
                                """
                            }
                        }
                    }
                }
            }

            post {
                always {
                    script {

                        // Publish Playwright HTML report.
                        publishHTML(target: [
                            reportName: 'Playwright HTML Report',
                            reportDir: 'qa-tests/reports/html-report',
                            reportFiles: 'index.html',
                            keepAll: true,
                            alwaysLinkToLastBuild: true,
                            allowMissing: true
                        ])

                        // Publish Allure report when results exist.
                        if (fileExists('qa-tests/allure-results')) {
                            allure([
                                includeProperties: false,
                                jdk: '',
                                results: [[
                                    path: 'qa-tests/allure-results'
                                ]]
                            ])
                        } else {
                            echo 'Allure results not found. Check whether the Allure reporter is configured in Playwright.'
                        }

                        // Archive reports and test artifacts.
                        archiveArtifacts(
                            aartifacts: 'qa-tests/reports/html-report/**,qa-tests/allure-results/**,qa-tests/test-results/**',
                            allowEmptyArchive: true
                    }
                }
            }
        }
    }

    // ================================================
    // GLOBAL POST ACTIONS
    // ================================================

    post {

        success {
            echo 'PLAYWRIGHT PIPELINE: SUCCESS'
        }

        failure {
            echo 'PLAYWRIGHT PIPELINE: FAILED'
        }

        aborted {
            echo 'PLAYWRIGHT PIPELINE: ABORTED'
        }

        always {
            script {

                def buildStatus = currentBuild.currentResult
                def statusText = buildStatus == 'SUCCESS' ? 'SUCCESS' : buildStatus

                echo """
                ========================================
                PLAYWRIGHT PIPELINE SUMMARY
                ========================================
                Status      : ${statusText}
                Environment : ${params.ENVIRONMENT}
                Browser     : ${params.BROWSER}
                Test Suite  : ${params.TEST_SUITE}
                Build       : #${env.BUILD_NUMBER}
                Duration    : ${currentBuild.durationString}
                Build URL   : ${env.BUILD_URL}
                ========================================
                """

                // Slack notification.
                try {
                    slackSend(
                        channel: env.SLACK_CHANNEL,
                        color: buildStatus == 'SUCCESS' ? 'good' : 'danger',
                        message: """
Playwright Pipeline: ${statusText}
Environment: ${params.ENVIRONMENT}
Browser: ${params.BROWSER}
Suite: ${params.TEST_SUITE}
Build: #${env.BUILD_NUMBER}
Duration: ${currentBuild.durationString}
Build URL: ${env.BUILD_URL}
"""
                    )
                } catch (Exception e) {
                    echo "Slack notification could not be sent: ${e.message}"
                }

                // Email notification.
                // Replace the recipient with your actual team email.
                try {
                    emailext(
                        to: 'your-team@example.com',
                        subject: "Playwright Pipeline - ${statusText} - Build #${env.BUILD_NUMBER}",
                        mimeType: 'text/html',
                        body: """
                        <html>
                        <body style="font-family: Arial, sans-serif;">
                            <h2>Playwright CI/CD Pipeline Report</h2>
                            <p><b>Status:</b> ${statusText}</p>
                            <p><b>Environment:</b> ${params.ENVIRONMENT}</p>
                            <p><b>Browser:</b> ${params.BROWSER}</p>
                            <p><b>Test Suite:</b> ${params.TEST_SUITE}</p>
                            <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
                            <p><b>Duration:</b> ${currentBuild.durationString}</p>
                            <p><a href="${env.BUILD_URL}">Open Jenkins Build</a></p>
                            <p><a href="${env.BUILD_URL}console">View Console Logs</a></p>
                        </body>
                        </html>
                        """
                    )
                } catch (Exception e) {
                    echo "Email notification could not be sent: ${e.message}"
                }
            }
        }
    }
}
