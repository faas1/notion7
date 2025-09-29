import { useState } from 'react';
import TemplateGallery from '../TemplateGallery';
import { Button } from '@/components/ui/button';

export default function TemplateGalleryExample() {
  const [showGallery, setShowGallery] = useState(true);

  const handleTemplateSelect = (templateId: string) => {
    console.log('Template selected:', templateId);
    setShowGallery(false);
  };

  const handleClose = () => {
    setShowGallery(false);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      {!showGallery && (
        <div className="max-w-md mx-auto text-center py-12">
          <h3 className="text-xl font-semibold mb-4">Template Gallery Demo</h3>
          <p className="text-muted-foreground mb-6">
            Click the button below to open the template gallery
          </p>
          <Button onClick={() => setShowGallery(true)} data-testid="button-open-gallery">
            Abrir Galeria de Templates
          </Button>
        </div>
      )}
      
      {showGallery && (
        <TemplateGallery 
          onTemplateSelect={handleTemplateSelect}
          onClose={handleClose}
        />
      )}
    </div>
  );
}