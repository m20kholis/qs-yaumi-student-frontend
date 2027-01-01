import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || sessionStorage.getItem('token') || null,
    student: localStorage.getItem('student') || sessionStorage.getItem('student') || null,
    role: localStorage.getItem('role') || sessionStorage.getItem('role') || null,
    connection: localStorage.getItem('connection') || sessionStorage.getItem('connection') || null,
    studentsList: null,
    isLoggingOut: false
  }),

  actions: {
    setToken(token, remember = false) {
      this.token = token
      if (remember) {
        localStorage.setItem('token', token)
      } else {
        sessionStorage.setItem('token', token)
      }
    },

    setStudent(student, remember = false) {
      this.student = student
      if (remember) {
        localStorage.setItem('student', student)
      } else {
        sessionStorage.setItem('student', student)
      }
    },

    setRole(role, remember = false) {
      this.role = role
      if (remember) {
        localStorage.setItem('role', role)
      } else {
        sessionStorage.setItem('role', role)
      }
    },

    setConnection(connection_name, remember = false) {
      this.connection = connection_name
      if (remember) {
        localStorage.setItem('connection', connection_name)
      } else {
        sessionStorage.setItem('connection', connection_name)
      }
    },

    async getStudents(force = false) {
      if (!force && this.studentsList && this.studentsList.length > 0) {
        // Cek jika data sudah memiliki kolom kartu, jika belum, refresh
        if (this.studentsList[0].kartu !== undefined) {
          return this.studentsList
        }
      }
      const remember = !!localStorage.getItem('token')
      const saved = remember ? localStorage.getItem('students_list') : sessionStorage.getItem('students_list')
      if (!force && saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed && parsed.length > 0 && parsed[0].kartu !== undefined) {
            this.studentsList = parsed
            return this.studentsList
          }
        } catch (e) {}
      }

      return await this.refreshStudents()
    },

    async refreshStudents() {
      try {
        const api = (await import('../api/axios')).default
        const res = await api.post('/listSiswa')
        if (res.data) {
          const list = Array.isArray(res.data) ? res.data : (Array.isArray(res.data?.data) ? res.data.data : [])
          this.studentsList = list
          const remember = !!localStorage.getItem('token')
          const str = JSON.stringify(list)
          if (remember) {
            localStorage.setItem('students_list', str)
          } else {
            sessionStorage.setItem('students_list', str)
          }
          return list
        }
      } catch (err) {
        console.error('Failed to fetch students list', err)
      }
      return this.studentsList || []
    },

    updateStudentData(kode, fields) {
      if (this.studentsList && Array.isArray(this.studentsList)) {
        const item = this.studentsList.find(s => s.kode === kode)
        if (item) {
          Object.assign(item, fields)
          const remember = !!localStorage.getItem('token')
          const str = JSON.stringify(this.studentsList)
          if (remember) {
            localStorage.setItem('students_list', str)
          } else {
            sessionStorage.setItem('students_list', str)
          }
        }
      }
    },

    async logout() {
      if (this.isLoggingOut) return;
      this.isLoggingOut = true;

      try {
        const { removeFirebaseToken } = await import('../firebase')
        const currentFcmToken = await removeFirebaseToken() // Hapus token dari Google & dapetin stringnya

        const api = (await import('../api/axios')).default
        if (this.token) {
          // Panggil ke backend, kirim token aktif HP ini untuk dihapus dari Database User ini (supaya tdk nyasar)
          await api.post('/logout', { fcm_token: currentFcmToken }, {
            headers: { Authorization: this.token }
          })
        }
      } catch (e) {
        console.error("Gagal memanggil API logout Frontend", e)
      }

      this.token = null
      this.student = null
      this.role = null
      this.connection = null
      this.studentsList = null

      localStorage.removeItem('token')
      localStorage.removeItem('student')
      localStorage.removeItem('role')
      localStorage.removeItem('students_list')

      sessionStorage.removeItem('token')
      sessionStorage.removeItem('student')
      sessionStorage.removeItem('role')
      sessionStorage.removeItem('students_list')

      this.isLoggingOut = false

      // redirect manual tanpa useRouter jika belum di halaman login
      if (window.location.pathname !== '/login') {
        window.location.replace('/login')
      }
    }
  }
})