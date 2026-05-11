function Footer() {
  return (
    <footer className="border-t border-white/50 bg-white/70">
      <div className="section-shell flex flex-col gap-4 py-8 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-slate-900">
            Try Before Buy - Virtual Fashion Try-On
          </p>
          <p>Preview outfits, judge fit faster, and checkout with confidence.</p>
        </div>
        <div className="flex gap-6">
          <span>Cloudinary Ready</span>
          <span>Replicate Ready</span>
          <span>Razorpay Ready</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
