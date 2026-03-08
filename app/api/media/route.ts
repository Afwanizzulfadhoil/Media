import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Media from '@/models/Media';

export async function GET() {
  try {
    await dbConnect();
    const media = await Media.find({}).sort({ uploadDate: -1 });
    return NextResponse.json(media);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
