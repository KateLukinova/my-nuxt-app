<template>
  <div class="account-form">
    <div class="form-header">
      <h2>Управление учетными записями</h2>
      <button class="btn btn-primary" @click="addNewAccount">
        ➕ Добавить учетную запись
      </button>
    </div>

    <div class="accounts-list">
      <div v-for="account in accounts" :key="account.id" class="account-item">
        <div class="account-card">
          <div class="card-header">
            <span>Учетная запись</span>
            <button class="btn btn-danger btn-small" @click="removeAccount(account.id)">
              🗑️ Удалить
            </button>
          </div>

          <div class="account-fields">
            <div class="field-group">
              <label class="field-label">
                Метка:
                <span class="info-icon" :title="'Введите текстовые метки, разделенные точкой с запятой (;). Максимум 50 символов.'">
                  ℹ️
                </span>
              </label>
              <div class="input-container">
                <input
                    v-model="accountLabels[account.id]"
                    placeholder="метка1; метка2; метка3"
                    maxlength="50"
                    @blur="updateAccountLabels(account.id)"
                    class="form-input"
                />
                <div class="word-limit">{{ (accountLabels[account.id] || '').length }}/50</div>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label">Тип записи:</label>
              <select
                  v-model="account.accountType"
                  @change="updateAccount(account.id)"
                  :class="['form-select', { 'error': errors[account.id]?.accountType }]"
              >
                <option value="">Выберите тип записи</option>
                <option value="LDAP">LDAP</option>
                <option value="Локальная">Локальная</option>
              </select>
            </div>

            <div class="field-group">
              <label class="field-label required">Логин:</label>
              <div class="input-container">
                <input
                    v-model="account.login"
                    placeholder="Введите логин"
                    maxlength="100"
                    @blur="validateAndUpdate(account.id)"
                    :class="['form-input', { 'error': errors[account.id]?.login }]"
                />
                <div class="word-limit">{{ (account.login || '').length }}/100</div>
              </div>
              <div v-if="errors[account.id]?.login" class="error-message">
                {{ errors[account.id]?.login }}
              </div>
            </div>

            <div class="field-group" v-if="account.accountType === 'Локальная'">
              <label class="field-label required">Пароль:</label>
              <div class="input-container">
                <div class="password-input-container">
                  <input
                      v-model="account.password"
                      :type="showPassword[account.id] ? 'text' : 'password'"
                      placeholder="Введите пароль"
                      maxlength="100"
                      @blur="validateAndUpdate(account.id)"
                      :class="['form-input', { 'error': errors[account.id]?.password }]"
                  />
                  <button
                    type="button"
                    class="password-toggle"
                    @click="togglePassword(account.id)"
                  >
                    {{ showPassword[account.id] ? '👁️' : '👁️‍🗨️' }}
                  </button>
                </div>
                <div class="word-limit">{{ (account.password || '').length }}/100</div>
              </div>
              <div v-if="errors[account.id]?.password" class="error-message">
                {{ errors[account.id]?.password }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="successMessage" class="success-message">
      {{ successMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAccountsStore, type Account } from '@/stores/account'

const accountsStore = useAccountsStore()

const accountLabels = ref<Record<string, string>>({})
const errors = ref<Record<string, { login?: string; password?: string; accountType?: string }>>({})
const showPassword = ref<Record<string, boolean>>({})
const successMessage = ref<string>('')

const accounts = computed(() => accountsStore.accounts)

const addNewAccount = () => {
  const newAccount = accountsStore.addAccount()
  accountLabels.value[newAccount.id] = accountsStore.formatLabels(newAccount.labels)
}

const removeAccount = (id: string) => {
  accountsStore.removeAccount(id)
  delete accountLabels.value[id]
  delete errors.value[id]
}

const updateAccountLabels = (id: string) => {
  const labelsString = accountLabels.value[id] || ''
  const labels = accountsStore.parseLabels(labelsString)
  accountsStore.updateAccount(id, { labels })
}

const validateAccount = (account: Account): boolean => {
  const accountErrors: { login?: string; password?: string } = {}

  if (!account.login.trim()) {
    accountErrors.login = 'Логин обязателен для заполнения'
  } else if (account.login.length > 100) {
    accountErrors.login = 'Логин не должен превышать 100 символов'
  }

  if (account.accountType === 'Локальная') {
    if (!account.password) {
      accountErrors.password = 'Пароль обязателен для локальной учетной записи'
    } else if (account.password.length > 100) {
      accountErrors.password = 'Пароль не должен превышать 100 символов'
    }
  }

  errors.value[account.id] = accountErrors
  return Object.keys(accountErrors).length === 0
}

const updateAccount = (id: string) => {
  const account = accounts.value.find(acc => acc.id === id)
  if (account) {
    if (validateAccount(account)) {
      accountsStore.updateAccount(id, account)
    }
  }
}

const validateAndUpdate = (id: string) => {
  const account = accounts.value.find(acc => acc.id === id)
  if (account) {
    if (validateAccount(account)) {
      accountsStore.updateAccount(id, account)
      showSuccessMessage('Учетная запись сохранена')
    }
  }
}

const togglePassword = (id: string) => {
  showPassword.value[id] = !showPassword.value[id]
}

const showSuccessMessage = (message: string) => {
  successMessage.value = message
  setTimeout(() => {
    successMessage.value = ''
  }, 3000)
}

// Инициализация
onMounted(() => {
  // Заполняем accountLabels из хранилища
  accounts.value.forEach(account => {
    accountLabels.value[account.id] = accountsStore.formatLabels(account.labels)
  })
})
</script>

<style scoped>
.account-form {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.account-item {
  margin-bottom: 15px;
}

.account-card {
  margin-bottom: 15px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background-color: white;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 20px;
  font-weight: 600;
}

.account-fields {
  display: grid;
  gap: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.field-label.required::after {
  content: '*';
  color: #f56c6c;
}

.info-icon {
  color: #909399;
  cursor: help;
  font-size: 14px;
}

.input-container {
  position: relative;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.form-input.error {
  border-color: #f56c6c;
  box-shadow: 0 0 0 2px rgba(245, 108, 108, 0.2);
}

.form-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  background-color: white;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-select:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.form-select.error {
  border-color: #f56c6c;
  box-shadow: 0 0 0 2px rgba(245, 108, 108, 0.2);
}

.password-input-container {
  display: flex;
  align-items: center;
  position: relative;
}

.password-input-container .form-input {
  padding-right: 45px;
}

.password-toggle {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  padding: 5px;
  color: #909399;
}

.password-toggle:hover {
  color: #409eff;
}

.word-limit {
  font-size: 12px;
  color: #909399;
  text-align: right;
  margin-top: 5px;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background-color: #409eff;
  color: white;
}

.btn-primary:hover {
  background-color: #66b1ff;
}

.btn-danger {
  background-color: #f56c6c;
  color: white;
}

.btn-danger:hover {
  background-color: #f78989;
}

.btn-small {
  padding: 8px 15px;
  font-size: 12px;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}

.success-message {
  position: fixed;
  top: 20px;
  right: 20px;
  background-color: #67c23a;
  color: white;
  padding: 15px 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
