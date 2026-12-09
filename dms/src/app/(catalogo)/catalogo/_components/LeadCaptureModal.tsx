'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getWhatsAppLink } from '@/lib/utils/format'

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511992963041'

type LeadCaptureModalProps = {
  open: boolean
  onClose: () => void
  team: string
  model: string | null
  size: string | null
  sellPrice: number | null
  productId: string | null
  /** Mensagem que vai pro WhatsApp — use {nome} onde o nome da pessoa deve entrar. */
  buildMessage: (name: string) => string
}

/** Pede nome + WhatsApp, salva como lead e só então manda pro WhatsApp —
 *  reaproveitado em todo botão de contato do catálogo (detalhe da camisa e cards da listagem). */
export default function LeadCaptureModal({
  open,
  onClose,
  team,
  model,
  size,
  sellPrice,
  productId,
  buildMessage,
}: LeadCaptureModalProps) {
  const [name, setName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [saving, setSaving] = useState(false)

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const supabase = createClient()
      const cleanPhone = whatsapp.replace(/\D/g, '')
      const phone = cleanPhone.startsWith('55') ? cleanPhone : '55' + cleanPhone
      const url = getWhatsAppLink(WHATSAPP_NUMBER, buildMessage(name.trim()))

      Promise.resolve(
        supabase.from('leads').insert({
          name: name.trim(),
          whatsapp: phone,
          product_id: productId,
          team,
          model,
          size,
          sell_price: sellPrice,
        })
      ).catch((err: unknown) => console.error('Error saving lead:', err))

      window.location.href = url
      onClose()
      setName('')
      setWhatsapp('')
    } catch (err) {
      console.error('Error in lead flow:', err)
      window.location.href = getWhatsAppLink(WHATSAPP_NUMBER, buildMessage(name.trim()))
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#1A1A1A] rounded-t-2xl sm:rounded-2xl border border-white/10 w-full sm:max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div>
            <h3 className="text-lg font-bold text-white">Quero essa camisa!</h3>
            <p className="text-xs text-gray-500 mt-0.5">Preencha para falar conosco no WhatsApp</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="lead-name" className="block text-xs font-semibold uppercase tracking-widest text-gray-500 mb-1.5">
              Seu nome
            </label>
            <input
              id="lead-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como podemos te chamar?"
              className="w-full rounded-xl bg-[#0A0A0A] border border-white/10 px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-[#C9A84C] focus:outline-none focus:ring-1 focus:ring-[#C9A84C] transition-colors"
            />
          </div>
          <div>
            <label htmlFor="lead-whatsapp" className="block text-xs font-semibold uppercase tracking-widest text-gray-500 mb-1.5">
              Seu WhatsApp
            </label>
            <input
              id="lead-whatsapp"
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="11999999999"
              className="w-full rounded-xl bg-[#0A0A0A] border border-white/10 px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-[#C9A84C] focus:outline-none focus:ring-1 focus:ring-[#C9A84C] transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-3 w-full px-6 py-4 rounded-xl bg-[#C9A84C] text-black font-bold uppercase tracking-wide text-base hover:bg-[#b8983f] transition-colors disabled:opacity-60"
          >
            {saving ? (
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            )}
            {saving ? 'Enviando...' : 'Ir para o WhatsApp'}
          </button>
          <p className="text-[10px] text-gray-600 text-center">
            Seus dados são usados apenas para contato sobre esta camisa.
          </p>
        </form>
      </div>
    </div>
  )
}
