import React from 'react'
import Link from "next/link"

const Footer = () => {
  return (
    <footer className="border-t py-4">
      <div className="container flex flex-col md:flex-row items-center justify-between gap-2 px-4 md:px-6">
        <p className="text-sm text-muted-foreground">© 2025 SevenSeas Lands. All rights reserved.</p>
        <p className="text-sm text-muted-foreground">Designed and Develped by <Link className="hover:text-black duration-300 underline" href="">9</Link></p>
      </div>
    </footer>
  )
}

export default Footer