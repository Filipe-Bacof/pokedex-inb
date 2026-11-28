'use client'

import { Bounce, ToastContainer } from 'react-toastify'

export default function Toaster() {
  return (
    <ToastContainer
      position="bottom-center"
      autoClose={1800}
      hideProgressBar
      newestOnTop
      theme="colored"
      transition={Bounce}
    />
  )
}
