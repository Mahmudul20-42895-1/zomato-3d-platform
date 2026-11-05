import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file provided.' },
        { status: 400 }
      );
    }

    const mime = file.type || '';
    const isVideo = mime.startsWith('video/');
    const isImage = mime.startsWith('image/');

    if (!isVideo && !isImage) {
      return NextResponse.json(
        { success: false, message: 'Only image or video files are supported.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const folder = isVideo ? 'videos' : 'images';
    const filename = `${timestamp}_${safeName}`;

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    await fs.promises.writeFile(filePath, buffer);

    const publicUrl = `/uploads/${folder}/${filename}`;

    return NextResponse.json({
      success: true,
      message: `${isVideo ? 'Video' : 'Image'} uploaded successfully!`,
      url: publicUrl,
      type: isVideo ? 'video' : 'image',
      name: file.name,
      size: file.size,
    });
  } catch (error: any) {
    console.error('Media upload API error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'File upload failed.' },
      { status: 500 }
    );
  }
}
