pipeline {
    agent any

        environment {
        IMAGE     = 'osho-site'
        TEST_PORT = '8081'
        LIVE_PORT = '80'
    }

    triggers { githubPush() }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.SHORT_SHA = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
                    env.TAG = "${env.BUILD_NUMBER}-${env.SHORT_SHA}"
                }
                echo "Version: ${env.TAG}"
            }
        }

                stage('Static checks') {
            steps {
                sh 'sh tests/check-site.sh'
            }
        }

                stage('Docker build') {
            steps {
                sh 'docker build --build-arg BUILD_VERSION=$TAG -t $IMAGE:$TAG -t $IMAGE:latest .'
            }
        }

                stage('Smoke test') {
            steps {
                sh 'docker run -d --name osho-test -p $TEST_PORT:80 $IMAGE:$TAG'
                sh 'sh tests/smoke-test.sh http://localhost:$TEST_PORT'
            }
            post {
                always { sh 'docker rm -f osho-test || true' }
            }
        }

                stage('Deploy') {
            steps {
                sh '''
                    docker rm -f osho-site || true
                    docker run -d --name osho-site --restart unless-stopped -p $LIVE_PORT:80 $IMAGE:$TAG
                '''
            }
        }

                stage('Verify live') {
            steps {
                sh 'sh tests/smoke-test.sh http://localhost:$LIVE_PORT'
            }
        }
    }
}