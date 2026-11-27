/* IELTS Boost Finally · Stage 92 Final GOAT production release contract metadata */
(function (global) {
  'use strict';
  global.IELTSBoostContract = Object.freeze({
    appId: 'IELTS-BOOST-84D-V1',
    release: '92.0.0-final-goat',
    version: '92.0.0',
    stage96Release: '96.0.0-lazy-data',
    dataSha256: '34072c56e503db77c38f6a3200951462608da5aaa270802a0a41125e7d7c7d24',
    stage96ManifestSha256: '6869be5d1aff1579a11344672115b0ab9b881f58fe4aeef12312244643e26cbd',
    vocabularySha256: '93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051',
    vocabularyManifestSha256: '2cd32dd69d14a15a7766fbd422821bda67f63faa50122221b2ca827659b92506',
    vocabularySearchManifestSha256: '52d9249c2f4e08bfd4f570f8c8ca9aca34f229b9ef4444b910fa334c7ea13314',
    storage: Object.freeze({
      main: 'ielts-boost-rebuilt-1.0',
      mainLegacy: 'ielts-boost-state-v1',
      advancedStudio: 'IELTSBoost_PlanA_Stage4050_v1',
      mainAudio: 'IELTSBoostMedia',
      studioAudio: 'IELTSBoostPlanA_Audio_v1',
      speakingAudio: 'ielts-boost-speaking-clips-v1',
      backupFormat: 'IELTSBoost.FullDeviceBackup',
      backupSchema: 2,
      stateDatabase: 'IELTSBoostState',
      stateDatabaseVersion: 1,
      stateStores: Object.freeze(['records','meta','rollback'])
    }),
    requiredCurriculum: Object.freeze({days:84, readingQuestions:0, readingSourceDays:84, listeningQuestions:420, vocabularyIndex:19000, dailyCoreWords:672, patterns:864, articles:61, mp3:84}),
    stage96: Object.freeze({baseDataMaxBytes: 1500000, shardCount: 84, preloadAhead: 1, patternCount: 864})
  });
})(window);
