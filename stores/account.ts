import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface AccountLabel {
    text: string
}

export interface Account {
    id: string
    labels: AccountLabel[]
    accountType: 'LDAP' | 'Локальная'
    login: string
    password: string | null
}

export const useAccountsStore = defineStore('accounts', () => {
    const accounts = ref<Account[]>([])

    const isLocalStorageAvailable = typeof window !== 'undefined' && window.localStorage

    const loadFromStorage = () => {
        if (!isLocalStorageAvailable) return

        try {
            const stored = localStorage.getItem('accounts')
            if (stored) {
                accounts.value = JSON.parse(stored)
            }
        } catch (error) {
            console.error('Ошибка загрузки из localStorage:', error)
        }
    }

    const saveToStorage = () => {
        if (!isLocalStorageAvailable) return

        try {
            localStorage.setItem('accounts', JSON.stringify(accounts.value))
        } catch (error) {
            console.error('Ошибка сохранения в localStorage:', error)
        }
    }

    const addAccount = () => {
        const newAccount: Account = {
            id: Date.now().toString(),
            labels: [],
            accountType: 'Локальная',
            login: '',
            password: ''
        }
        accounts.value.push(newAccount)
        saveToStorage()
        return newAccount
    }

    const removeAccount = (id: string) => {
        accounts.value = accounts.value.filter(account => account.id !== id)
        saveToStorage()
    }

    const updateAccount = (id: string, updates: Partial<Account>) => {
        const index = accounts.value.findIndex(account => account.id === id)
        if (index !== -1) {
            accounts.value[index] = { ...accounts.value[index], ...updates }
            saveToStorage()
        }
    }

    const parseLabels = (labelsString: string): AccountLabel[] => {
        if (!labelsString.trim()) return []

        return labelsString
            .split(';')
            .map(label => label.trim())
            .filter(label => label.length > 0)
            .map(label => ({ text: label }))
    }

    const formatLabels = (labels: AccountLabel[]): string => {
        return labels.map(label => label.text).join('; ')
    }

    if (typeof window !== 'undefined') {
        loadFromStorage()
    }

    return {
        accounts,
        addAccount,
        removeAccount,
        updateAccount,
        parseLabels,
        formatLabels
    }
})
