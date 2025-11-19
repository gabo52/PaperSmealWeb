'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Cropper, { type Area } from 'react-easy-crop';
import { UploadCloud, FlaskConical, Loader2, Scissors } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface AnalysisViewProps {
  onAnalyze: (image: string) => void;
  isLoading: boolean;
}

export function AnalysisView({ onAnalyze, isLoading }: AnalysisViewProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sampleImage = PlaceHolderImages.find(p => p.id === 'pap-smear-sample');

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      let imageDataUrl = await readFile(file);
      setImageSrc(imageDataUrl);
    }
  };

  const handleUseSampleImage = () => {
    if (sampleImage) {
        setImageSrc(sampleImage.imageUrl);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!imageSrc) return;
    try {
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
      onAnalyze(croppedImage);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-headline">
          <UploadCloud className="text-primary" />
          Upload Image for Analysis
        </CardTitle>
        <CardDescription>
          Upload a Pap smear image, crop the desired area, and click Analyze.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {imageSrc ? (
          <div className="space-y-4">
             <div className="relative w-full aspect-video rounded-lg overflow-hidden border-2 border-dashed">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={4/3}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, area) => setCroppedAreaPixels(area)}
                classes={{
                    containerClassName: 'react-easy-crop-container',
                    cropAreaClassName: 'react-easy-crop-crop-area',
                }}
              />
            </div>
            <div className="flex justify-between items-center gap-4">
               <Button variant="ghost" onClick={() => setImageSrc(null)}>
                Choose a different image
               </Button>
               <Button onClick={handleAnalyzeClick} disabled={isLoading || !croppedAreaPixels}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <FlaskConical className="mr-2 h-4 w-4" /> Analyze
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-12 text-center space-y-4">
            <div className="bg-secondary p-4 rounded-full">
              <UploadCloud className="h-12 w-12 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Drag & drop an image here, or click to select a file.</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFileChange}
            />
            <div className="flex gap-4">
                <Button onClick={() => inputRef.current?.click()}>
                  Upload Image
                </Button>
                {sampleImage && (
                    <Button variant="secondary" onClick={handleUseSampleImage}>
                        Use Sample
                    </Button>
                )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result as string), false);
    reader.readAsDataURL(file);
  });
}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new window.Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

async function getCroppedImg(imageSrc: string, pixelCrop: Area | null): Promise<string> {
  if (!pixelCrop) return imageSrc;
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas context not found');
  }

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    resolve(canvas.toDataURL('image/jpeg'));
  });
}
