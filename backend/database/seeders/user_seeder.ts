import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'

export default class UserSeeder extends BaseSeeder {
  static environment = ['development', 'production']

  async run() {
    const exists = await User.findBy('email', 'admin@betalent.tech')
    if (!exists) {
      await User.create({
        email: 'admin@betalent.tech',
        password: 'admin123',
        fullName: 'Admin',
        role: 'ADMIN',
      })
    }
  }
}
