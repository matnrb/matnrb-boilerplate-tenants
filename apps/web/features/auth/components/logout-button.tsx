'use client'

import { logoutAction } from '../actions/auth.actions'
import { Button } from '@workspace/ui/components/button'
import { useRouter } from 'next/navigation'

export function LogoutButton() {
  const router = useRouter()

  const logout = async () => {
    const result = await logoutAction()
    if (result.status === 'error') {
      return
    }
    router.push('/auth/login')
  }

  return <Button onClick={logout}>Logout</Button>
}
