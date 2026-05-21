import http from 'k6/http'
import { check, sleep, group } from 'k6'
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

export function setup() {
    const username = `${randomString(10)}@test.com`
    const password = randomString(10)

    http.post(`${BASE_URL}/api/users`,
        JSON.stringify({ username, password }),
        { headers: { 'Content-Type': 'application/json' } }
    )

    const loginRes = http.post(`${BASE_URL}/api/users/token/login`,
        JSON.stringify({ username, password }),
        { headers: { 'Content-Type': 'application/json' } }
    )

    return { token: loginRes.json('token') }
}

export default function(data) {
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${data.token}`  // ← adicionou "Token " antes
    }

    group('Produtos (Pizzas)', () => {

        group('POST recomendar pizza', () => {
            const response = http.post(`${BASE_URL}/api/pizza`,
                JSON.stringify({
                    maxCaloriesPerSlice: 500,
                    mustBeVegetarian: false
                }),
                { headers }
            )
            check(response, {
                'status 200': (r) => r.status === 200,
                'tem pizza': (r) => r.json('pizza') !== null,
                'tempo menor que 2s': (r) => r.timings.duration < 2000
            })
        })

    })

    sleep(1)
}