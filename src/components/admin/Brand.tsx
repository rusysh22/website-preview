import React from 'react'

export function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="Muntigunung" style={{ height: 64, width: 'auto' }} />
      <span style={{ fontWeight: 700, letterSpacing: '0.08em', fontSize: 13, opacity: 0.7 }}>CMS</span>
    </div>
  )
}

export function Icon() {
  return (
    <svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#8B2329" />
      <path d="M6 28 L16 16 L22 22 L27 17 L34 28 Z" fill="#FBF6EF" />
      <circle cx="20" cy="15" r="4" fill="#B98A47" />
    </svg>
  )
}

export function Welcome() {
  return (
    <div
      style={{
        background: 'linear-gradient(120deg,#8B2329,#5C1418)',
        color: '#FBF6EF',
        borderRadius: 16,
        padding: '22px 26px',
        marginBottom: 24,
      }}
    >
      <h3 style={{ margin: 0, fontSize: 20 }}>Welcome to the Muntigunung CMS</h3>
      <p style={{ margin: '8px 0 0', opacity: 0.85, maxWidth: 720, lineHeight: 1.5 }}>
        Add and edit products under <b>Catalogue</b>, update page text under <b>Pages</b>, and follow up on
        quote requests and trek inquiries in <b>Inbox → Inquiries</b>. Changes appear on the website
        immediately. <a href="/" target="_blank" style={{ color: '#E9C98F' }}>Open the website ↗</a>
      </p>
    </div>
  )
}
