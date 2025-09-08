import React, { useState } from 'react';
import { Copy, Check, Share2, ExternalLink } from 'lucide-react';

interface ShareableLinkProps {
  tutorId: string;
  tutorName: string;
}

const ShareableLink = ({ tutorId, tutorName }: ShareableLinkProps) => {
  const [copied, setCopied] = useState(false);
  
  // Convert tutor name to URL-friendly format
  const urlFriendlyName = tutorName
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  
  const bookingUrl = `${window.location.origin}/book/${urlFriendlyName}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const shareViaEmail = () => {
    const subject = `Book a tutoring session with ${tutorName}`;
    const body = `Hi there!\n\nI'd like to invite you to book a tutoring session with me.\n\nYou can view my available times and book directly using this link:\n${bookingUrl}\n\nLooking forward to working with you!\n\nBest regards,\n${tutorName}`;
    
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center mb-4">
        <Share2 className="h-6 w-6 text-[#E74C3C] mr-2" />
        <h2 className="text-xl font-bold text-[#2C3E50]">Share Your Booking Link</h2>
      </div>
      
      <p className="text-[#7F8C8D] mb-4">
        Share this link with students so they can book sessions with you directly.
      </p>

      {/* URL Display */}
      <div className="bg-[#ECF0F1] p-4 rounded-lg mb-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 mr-4">
            <p className="text-sm text-[#7F8C8D] mb-1">Your booking link:</p>
            <p className="font-mono text-[#2C3E50] text-sm break-all">{bookingUrl}</p>
          </div>
          <button
            onClick={copyToClipboard}
            className="bg-[#E74C3C] hover:bg-red-600 text-white p-2 rounded-lg transition-all duration-300 flex-shrink-0"
            title="Copy to clipboard"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={copyToClipboard}
          className="flex-1 bg-[#3498DB] hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? 'Copied!' : 'Copy Link'}</span>
        </button>
        
        <button
          onClick={shareViaEmail}
          className="flex-1 bg-[#2ECC71] hover:bg-green-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Share via Email</span>
        </button>
        
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 bg-[#F39C12] hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Preview</span>
        </a>
      </div>

      {copied && (
        <div className="mt-3 text-center">
          <p className="text-sm text-green-600 font-medium">Link copied to clipboard!</p>
        </div>
      )}
    </div>
  );
};

export default ShareableLink;