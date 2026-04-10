import { NextRequest, NextResponse } from 'next/server';
import { openai, AI_MODEL } from '@/lib/ai/client';
import { SYSTEM_PROMPT_RECEIPT } from '@/lib/ai/prompts';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const formData = await request.formData();
    const photo = formData.get('photo') as File;

    if (!photo) {
      return NextResponse.json({ error: 'Foto tidak ditemukan' }, { status: 400 });
    }

    // Convert to base64
    const bytes = await photo.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mimeType = photo.type || 'image/jpeg';

    // Upload to Supabase Storage
    const fileName = `${user.id}/${Date.now()}-${photo.name}`;
    await supabase.storage.from('receipts').upload(fileName, photo, {
      contentType: mimeType,
    });

    const today = new Date().toISOString().split('T')[0];

    // Try vision-capable request
    try {
      const completion = await openai.chat.completions.create({
        model: AI_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT_RECEIPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: `Tanggal hari ini: ${today}. Analisis foto struk berikut:` },
              { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
            ],
          },
        ],
        temperature: 0.3,
      });

      const responseText = completion.choices[0]?.message?.content || '';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        return NextResponse.json({ error: 'AI gagal membaca struk. Coba foto yang lebih jelas.' }, { status: 422 });
      }

      const draft = JSON.parse(jsonMatch[0]);

      await supabase.from('ai_extraction_logs').insert({
        user_id: user.id,
        source: 'photo',
        raw_input: `photo: ${fileName}`,
        ai_response: draft,
        model_used: AI_MODEL,
        confidence: draft.confidence || 0.7,
      });

      return NextResponse.json({ draft: { ...draft, source: 'photo' } });
    } catch {
      // Fallback: model might not support vision
      return NextResponse.json(
        { error: 'Model AI saat ini tidak mendukung analisis gambar. Gunakan mode Chat untuk menginput transaksi secara manual.' },
        { status: 422 }
      );
    }
  } catch (error) {
    console.error('Photo AI error:', error);
    return NextResponse.json(
      { error: 'Gagal memproses foto. Coba lagi.' },
      { status: 500 }
    );
  }
}
