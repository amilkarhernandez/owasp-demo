pipeline {
    agent any

    stages {
        stage('Git Clone') {
            steps {
                git branch: 'master',
                    credentialsId: '78c79....',
                    url: 'https://github.com/amilkarhernandez/owasp-demo.git'
            }
        }

        stage('Stop Previous') {
            steps {
                sh 'docker-compose down --remove-orphans 2>/dev/null || true'
                sh 'docker rm -f owasp-demo-frontend 2>/dev/null || true'
                sh 'docker rm -f owasp-demo-backend 2>/dev/null || true'
                sh 'docker ps -q --filter "publish=8096" | xargs -r docker rm -f || true'
            }
        }

        stage('Deploy') {
            steps {
                sh 'docker-compose up --build -d'
            }
        }

        stage('Success') {
            steps {
                echo 'OWASP Demo deployed successfully on port 8096!'
            }
        }
    }
}
