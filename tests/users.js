import http from 'k6/http'
import { check, sleep, group, fail } from 'k6'
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js'

const BASE_URL = 'https://quickpizza.grafana.com'

export let options = {
    stages: [
        { duration: '30s', target: 5 },
        { duration: '1m', target: 5 },
        { duration: '30s', target: 0 }
    ],
    thresholds: {
        http_req_duration: ['p(95)<2000'],
        http_req_failed: ['rate<0.01']
    }
}

export default function() {
    const username = `${randomString(10)}@test.com`
    const password = randomString(10)
    let token = ''

    group('Clientes', () => {

        group('POST registrar usuario', () => {
            const response = http.post(`${BASE_URL}/api/users`,
                JSON.stringify({ username, password }),
                { headers: { 'Content-Type': 'application/json' } }
            )
            check(response, {
                'status 201': (r) => r.status === 201,
                'tem id': (r) => r.json('id') > 0,
                'tempo menor que 2s': (r) => r.timings.duration < 2000
            }) || fail('Registro falhou')
        })

        group('POST login usuario', () => {
            const response = http.post(`${BASE_URL}/api/users/token/login`,
                JSON.stringify({ username, password }),
                { headers: { 'Content-Type': 'application/json' } }
            )
            check(response, {
                'status 200': (r) => r.status === 200,
                'tem token': (r) => r.json('token') !== '',
                'tempo menor que 2s': (r) => r.timings.duration < 2000
            })
            token = response.json('token')
        })

        group('POST logout usuario', () => {
            const response = http.post(`${BASE_URL}/api/users/token/logout`,
                null,
                { headers: { 'Authorization': `Token ${token}` } }
            )
            check(response, {
                'status 200': (r) => r.status === 200,
                'tempo menor que 2s': (r) => r.timings.duration < 2000
            })
        })

    })

    sleep(1)
}