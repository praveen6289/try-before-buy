import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import UploadBox from '../components/UploadBox';
import Loader from '../components/Loader';
import TryOnResult from '../components/TryOnResult';
import SizeSuggestionCard from '../components/SizeSuggestionCard';
import { useCart } from '../context/CartContext';

function TryOn() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [uploadedPhotoAsset, setUploadedPhotoAsset] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [photoSubjectType, setPhotoSubjectType] = useState('');
  const [measurements, setMeasurements] = useState({
    ageMonths: '',
    heightCm: '',
    weightKg: ''
  });
  const [sizeSuggestion, setSizeSuggestion] = useState(null);
  const [tryOnResult, setTryOnResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState('');

  var isKidsProduct = product?.audience === 'kids';
  var expectedPhotoType = isKidsProduct ? 'child' : 'adult';

  var audienceWarning = useMemo(
    function () {
      if (!product) {
        return '';
      }

      if (isKidsProduct) {
        return 'This is a kidswear product. Upload a child photo only and confirm the photo type as child.';
      }

      return (
        'This is a ' +
        (product.audience || 'adult') +
        " product. Upload an adult photo only. Child photos are not supported here even if adult measurements are entered."
      );
    },
    [product, isKidsProduct]
  );

  var mismatchWarning =
    photoSubjectType && photoSubjectType !== expectedPhotoType
      ? 'Selected photo type does not match this product audience. Please switch to a ' +
        expectedPhotoType +
        ' photo.'
      : '';

  useEffect(() => {
    axiosClient
      .get('/products/' + productId)
      .then(function (response) {
        setProduct(response.data.data);
        setSelectedSize((response.data.data.sizeOptions || [])[0] || '');
      })
      .finally(function () {
        setLoading(false);
      });
  }, [productId]);

  function handlePhotoChange(event) {
    var file = event.target.files?.[0];
    setPhotoFile(file || null);
    setUploadedPhotoAsset(null);
    setPhotoPreview(file ? URL.createObjectURL(file) : '');
    setTryOnResult(null);
    setMessage('');
  }

  function handleMeasurementChange(event) {
    setMeasurements(function (prev) {
      return {
        ...prev,
        [event.target.name]: event.target.value
      };
    });
  }

  function uploadPhoto() {
    if (!photoFile) {
      return Promise.reject(new Error('Please upload a clear person photo first.'));
    }

    if (uploadedPhotoAsset) {
      return Promise.resolve(uploadedPhotoAsset);
    }

    var formData = new FormData();
    formData.append('image', photoFile);

    return axiosClient
      .post('/uploads/person-photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      .then(function (response) {
        setUploadedPhotoAsset(response.data.data);
        return response.data.data;
      });
  }

  function runTryOn() {
    if (
      !measurements.heightCm ||
      !measurements.weightKg ||
      !selectedSize ||
      !photoSubjectType ||
      (isKidsProduct && !measurements.ageMonths)
    ) {
      setMessage(
        'Please complete measurements, choose the correct photo type, and select a size before generating.'
      );
      return;
    }

    if (photoSubjectType !== expectedPhotoType) {
      setMessage(
        'This product requires a ' +
          expectedPhotoType +
          ' photo. The app cannot verify the person automatically from the image, so please upload the correct photo and confirm it below.'
      );
      return;
    }

    setProcessing(true);
    setMessage('');

    uploadPhoto()
      .then(function (uploadedAsset) {
        return axiosClient
          .post('/size/suggest', {
            ageMonths: isKidsProduct ? Number(measurements.ageMonths || 0) : 0,
            heightCm: Number(measurements.heightCm),
            weightKg: Number(measurements.weightKg),
            productId: productId,
            selectedSize: selectedSize
          })
          .then(function (response) {
            setSizeSuggestion(response.data.data);
            return uploadedAsset;
          });
      })
      .then(function (uploadedAsset) {
        return axiosClient.post('/tryon/create', {
          productId: productId,
          userPhotoUrl: uploadedAsset.imageUrl,
          userPhotoPublicId: uploadedAsset.imagePublicId,
          userPhotoFormat: uploadedAsset.imageFormat,
          userPhotoVersion: uploadedAsset.imageVersion,
          ageMonths: isKidsProduct ? Number(measurements.ageMonths || 0) : 0,
          heightCm: Number(measurements.heightCm),
          weightKg: Number(measurements.weightKg),
          selectedSize: selectedSize,
          photoSubjectType: photoSubjectType
        });
      })
      .then(function (response) {
        setTryOnResult(response.data.data);
        setMessage('Preview generated successfully.');
      })
      .catch(function (error) {
        setMessage(
          error.response?.data?.message || error.message || 'Failed to generate try-on preview.'
        );
      })
      .finally(function () {
        setProcessing(false);
      });
  }

  function handleAddToCart() {
    if (!product) {
      return;
    }

    addToCart({
      productId: product._id,
      quantity: 1,
      selectedSize: sizeSuggestion?.selectedSize || selectedSize,
      previewUrl: tryOnResult?.generatedPreviewUrl || ''
    }).then(function () {
      navigate('/cart');
    });
  }

  if (loading) {
    return (
      <div className="section-shell flex min-h-[50vh] items-center justify-center py-12">
        <Loader label="Preparing try-on studio" />
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="section-shell py-12">
      <div className="mb-10 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Virtual Try-On
        </p>
        <h1 className="text-4xl font-extrabold text-slate-900">
          Generate a preview for {product.name}
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <UploadBox
            label="Upload Person Photo"
            helperText="Use a clear front-facing image for the most realistic garment placement."
            preview={photoPreview}
            onChange={handlePhotoChange}
          />

          <div className="rounded-[1.5rem] border border-fuchsia-200 bg-fuchsia-50 px-5 py-4 text-sm leading-6 text-fuchsia-900">
            {audienceWarning}
          </div>

          <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900">
            The app does not automatically detect whether the uploaded image is of a child or an adult.
            Please choose the correct photo type below. The declared photo type must match the selected product audience.
            Uploaded person photos are stored privately and are deleted after a successful preview when private storage is enabled.
          </div>

          <div className="glass-card card-border rounded-[2rem] p-6">
            <p className="text-lg font-bold text-slate-900">Body Measurements</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={function () {
                  setPhotoSubjectType('adult');
                  setMessage('');
                }}
                className={
                  photoSubjectType === 'adult'
                    ? 'rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white'
                    : 'rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700'
                }
              >
                Uploaded photo is an adult
              </button>
              <button
                type="button"
                onClick={function () {
                  setPhotoSubjectType('child');
                  setMessage('');
                }}
                className={
                  photoSubjectType === 'child'
                    ? 'rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white'
                    : 'rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700'
                }
              >
                Uploaded photo is a child
              </button>
            </div>

            <div className="mt-4 rounded-[1.25rem] border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm font-medium text-cyan-900">
              Expected photo type for this product: <span className="font-bold capitalize">{expectedPhotoType}</span>
            </div>

            {mismatchWarning && (
              <div className="mt-4 rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {mismatchWarning}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {isKidsProduct && (
                <input
                  type="number"
                  name="ageMonths"
                  value={measurements.ageMonths}
                  onChange={handleMeasurementChange}
                  placeholder="Age in months"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-cyan-500"
                />
              )}
              <input
                type="number"
                name="heightCm"
                value={measurements.heightCm}
                onChange={handleMeasurementChange}
                placeholder="Height (cm)"
                className={
                  'rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-cyan-500 ' +
                  (isKidsProduct ? '' : 'sm:col-span-2')
                }
              />
              <input
                type="number"
                name="weightKg"
                value={measurements.weightKg}
                onChange={handleMeasurementChange}
                placeholder="Weight (kg)"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-cyan-500 sm:col-span-2"
              />
            </div>

            <div className="mt-5">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Select size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizeOptions.map(function (size) {
                  var active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={function () {
                        setSelectedSize(size);
                      }}
                      className={
                        active
                          ? 'rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white'
                          : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700'
                      }
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={runTryOn}
              disabled={processing}
              className="mt-6 rounded-full bg-cyan-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {processing ? 'Generating Preview...' : 'Try Before Buy'}
            </button>

            {message && <p className="mt-4 text-sm font-medium text-slate-700">{message}</p>}
          </div>
        </div>

        <div className="space-y-6">
          {processing && <Loader label="Uploading, sizing, and generating try-on preview" />}
          <SizeSuggestionCard suggestion={sizeSuggestion} />
          <TryOnResult result={tryOnResult} productName={product.name} />
          {tryOnResult && (
            <button
              type="button"
              onClick={handleAddToCart}
              className="rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Add Product To Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TryOn;
