import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const body = await request.json();
    const { type, amount, description, category_name, date, notes, source } = body;

    if (!type || !amount || !description) {
      return NextResponse.json({ error: 'Data transaksi tidak lengkap' }, { status: 400 });
    }

    // Find matching category
    const { data: categories } = await supabase
      .from('categories')
      .select('id')
      .eq('user_id', user.id)
      .eq('name', category_name)
      .limit(1);

    const categoryId = categories?.[0]?.id || null;

    // Get default account
    const { data: accounts } = await supabase
      .from('accounts')
      .select('id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .limit(1);

    const accountId = accounts?.[0]?.id || null;

    // Insert transaction
    const { data: transaction, error: txnError } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        account_id: accountId,
        category_id: categoryId,
        type,
        amount,
        description,
        notes: notes || null,
        date: date || new Date().toISOString(),
        source: source || 'manual',
        status: 'confirmed',
      })
      .select()
      .single();

    if (txnError) {
      console.error('Transaction insert error:', txnError);
      return NextResponse.json({ error: 'Gagal menyimpan transaksi' }, { status: 500 });
    }

    // Update account balance
    if (accountId) {
      const balanceChange = type === 'income' ? Number(amount) : -Number(amount);
      const { data: accData } = await supabase
        .from('accounts')
        .select('balance')
        .eq('id', accountId)
        .single();
      
      if (accData) {
        await supabase
          .from('accounts')
          .update({ balance: Number(accData.balance) + balanceChange })
          .eq('id', accountId);
      }
    }

    return NextResponse.json({ transaction });
  } catch (error) {
    console.error('Transaction API error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const type = searchParams.get('type');

    let query = supabase
      .from('transactions')
      .select('*, category:categories(*), account:accounts(*)')
      .eq('user_id', user.id)
      .eq('status', 'confirmed')
      .order('date', { ascending: false })
      .limit(limit);

    if (type && type !== 'all') {
      query = query.eq('type', type);
    }

    const { data: transactions, error } = await query;

    if (error) {
      return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 });
    }

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
