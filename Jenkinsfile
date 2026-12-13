pipeline {
    agent any
    stages {
        stage('Hello') {
            steps {
                echo 'Namaste Jenkins!'
                sh 'whoami'
                sh 'docker --version'
                sh 'ls -la'
            }
        }
    }
}