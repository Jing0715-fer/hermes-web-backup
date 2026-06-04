import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audioFile = formData.get('audio') as File | null

    if (!audioFile) {
      return NextResponse.json({ error: 'Audio file is required' }, { status: 400 })
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()

    const audioBuffer = await audioFile.arrayBuffer()
    const base64Audio = Buffer.from(audioBuffer).toString('base64')

    const result = await zai.asr.create({
      audio: base64Audio,
      format: audioFile.type.split('/')[1] || 'wav',
    })

    return NextResponse.json({ text: result.text || '' })
  } catch (error) {
    console.error('ASR error:', error)
    return NextResponse.json({ error: 'ASR failed' }, { status: 500 })
  }
}
