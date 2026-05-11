var axios = require('axios');

var API_BASE = 'https://api.replicate.com/v1';

function getProvider() {
  if (process.env.AI_PROVIDER) {
    return process.env.AI_PROVIDER;
  }

  if (process.env.REPLICATE_API_TOKEN && process.env.REPLICATE_VTON_MODEL) {
    return 'replicate';
  }

  return 'mock';
}

function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function parseModelRef(modelRef) {
  var normalized = String(modelRef || '').trim();
  var version = '';
  var parts = normalized.split(':');
  var ownerModel = parts[0] || '';

  if (parts.length > 1) {
    version = parts.slice(1).join(':');
  }

  parts = ownerModel.split('/');
  if (parts.length !== 2) {
    return null;
  }

  return {
    owner: parts[0],
    model: parts[1],
    version: version
  };
}

function getReplicateHeaders() {
  return {
    Authorization: 'Bearer ' + process.env.REPLICATE_API_TOKEN,
    'Content-Type': 'application/json',
    Prefer: 'wait=5'
  };
}

function getReplicateModel(modelRef) {
  return axios({
    method: 'get',
    url: API_BASE + '/models/' + modelRef.owner + '/' + modelRef.model,
    headers: {
      Authorization: 'Bearer ' + process.env.REPLICATE_API_TOKEN,
      'Content-Type': 'application/json'
    }
  }).then(function (response) {
    return response.data;
  });
}

function createPredictionWithVersion(versionId, input) {
  return axios({
    method: 'post',
    url: API_BASE + '/predictions',
    headers: getReplicateHeaders(),
    data: {
      version: versionId,
      input: input
    }
  }).then(function (response) {
    return response.data;
  });
}

function normalizeOutput(output) {
  if (typeof output === 'string') {
    return output;
  }

  if (Object.prototype.toString.call(output) === '[object Array]' && output.length) {
    return output[0];
  }

  if (output && output.url) {
    return output.url;
  }

  return '';
}

function createReplicatePrediction(input) {
  var modelRef = parseModelRef(process.env.REPLICATE_VTON_MODEL);

  if (!process.env.REPLICATE_API_TOKEN || !modelRef) {
    var configError = new Error('Replicate is not configured correctly');
    configError.statusCode = 500;
    throw configError;
  }

  if (modelRef.version) {
    return createPredictionWithVersion(modelRef.version, input);
  }

  return getReplicateModel(modelRef).then(function (modelData) {
    if (modelData && modelData.latest_version && modelData.latest_version.id) {
      return createPredictionWithVersion(modelData.latest_version.id, input);
    }

    return axios({
      method: 'post',
      url: API_BASE + '/models/' + modelRef.owner + '/' + modelRef.model + '/predictions',
      headers: getReplicateHeaders(),
      data: {
        input: input
      }
    }).then(function (response) {
      return response.data;
    });
  });
}

function getReplicatePrediction(url) {
  return axios({
    method: 'get',
    url: url,
    headers: {
      Authorization: 'Bearer ' + process.env.REPLICATE_API_TOKEN,
      'Content-Type': 'application/json'
    }
  }).then(function (response) {
    return response.data;
  });
}

function runReplicateTryOn(payload) {
  var input = buildReplicateInput(payload);

  return createReplicatePrediction(input).then(function (prediction) {
    var attempts = 0;

    function poll(currentPrediction) {
      if (
        currentPrediction.status === 'succeeded' ||
        currentPrediction.status === 'failed' ||
        currentPrediction.status === 'canceled'
      ) {
        return currentPrediction;
      }

      attempts += 1;

      if (attempts > 30) {
        var timeoutError = new Error('Replicate prediction timed out');
        timeoutError.statusCode = 504;
        throw timeoutError;
      }

      return wait(2000).then(function () {
        return getReplicatePrediction(currentPrediction.urls.get).then(poll);
      });
    }

    return poll(prediction).then(function (finalPrediction) {
      if (finalPrediction.status !== 'succeeded') {
        var failedError = new Error(finalPrediction.error || 'Replicate try-on failed');
        failedError.statusCode = 502;
        throw failedError;
      }

      return {
        provider: 'replicate',
        outputUrl: normalizeOutput(finalPrediction.output),
        raw: finalPrediction
      };
    });
  });
}

function inferIdmVtonCategory(payload) {
  var text = String(payload.productCategory || payload.productName || '')
    .toLowerCase()
    .trim();

  if (
    text.indexOf('frock') !== -1 ||
    text.indexOf('dress') !== -1 ||
    text.indexOf('ethnic') !== -1 ||
    text.indexOf('gown') !== -1 ||
    text.indexOf('suit') !== -1
  ) {
    return 'dresses';
  }

  if (
    text.indexOf('pant') !== -1 ||
    text.indexOf('jean') !== -1 ||
    text.indexOf('short') !== -1 ||
    text.indexOf('skirt') !== -1 ||
    text.indexOf('lower') !== -1
  ) {
    return 'lower_body';
  }

  return 'upper_body';
}

function buildReplicateInput(payload) {
  var modelRef = String(process.env.REPLICATE_VTON_MODEL || '');
  var garmentDescription = String(
    payload.productDescription || payload.productName || 'Fashion outfit'
  );

  if (modelRef === 'cuuupid/idm-vton') {
    return {
      human_img: payload.userPhotoUrl,
      garm_img: payload.garmentImageUrl,
      garment_des: garmentDescription,
      category: inferIdmVtonCategory(payload),
      crop: false,
      force_dc: inferIdmVtonCategory(payload) === 'dresses',
      steps: 30,
      seed: 42
    };
  }

  return {
    person_image: payload.userPhotoUrl,
    garment_image: payload.garmentImageUrl
  };
}

function runMockTryOn(payload) {
  return Promise.resolve({
    provider: 'mock',
    outputUrl:
      'https://placehold.co/900x1200/png?text=' +
      encodeURIComponent('Mock Preview for ' + payload.productName),
    raw: {
      status: 'succeeded'
    }
  });
}

var adapters = {
  replicate: runReplicateTryOn,
  mock: runMockTryOn
};

function generateTryOn(payload) {
  var provider = getProvider();
  var adapter = adapters[provider] || adapters.mock;

  return adapter(payload);
}

module.exports = {
  generateTryOn: generateTryOn,
  getProvider: getProvider
};
