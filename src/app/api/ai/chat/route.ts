import { NextRequest, NextResponse } from 'next/server';
import { openai, AI_MODEL } from '@/lib/ai/client';
import { SYSTEM_PROMPT_TRANSACTION } from '@/lib/ai/prompts';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const { message } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Pesan tidak boleh kosong' }, { status: 400 });
    }

    // Add today's date context
    const today = new Date().toISOString().split('T')[0];
    const contextMessage = `Tanggal hari ini: ${today}\n\nPesan user: ${message}`;

    const completion = await openai.chat.completions.create({
      model: AI_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT_TRANSACTION },
        { role: 'user', content: contextMessage },
      ],
      temperature: 0.3,
    });

    const responseText = completion.choices[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'AI gagal mengekstrak data transaksi' }, { status: 422 });
    }

    const draft = JSON.parse(jsonMatch[0]);

    // Log the extraction
    await supabase.from('ai_extraction_logs').insert({
      user_id: user.id,
      source: 'chat',
      raw_input: message,
      ai_response: draft,
      model_used: AI_MODEL,
      confidence: draft.confidence || 0.8,
    });

    return NextResponse.json({ draft: { ...draft, source: 'chat' } });
  } catch (error) {
    console.error('Chat AI error:', error);
    return NextResponse.json(
      { error: 'Gagal memproses pesan. Coba lagi.' },
      { status: 500 }
    );
  }
}
