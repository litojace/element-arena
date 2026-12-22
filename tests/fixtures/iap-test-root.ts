/**
 * A throwaway self-signed root certificate (DER, base64), NOT Apple's: the
 * Founder pack's route tests give it to Apple's verifier as its only trust
 * anchor, so a payload that isn't signed under it is refused. Its private
 * key was never kept.
 */
export const TEST_ROOT_CA_B64 =
  "MIIBsDCCAVWgAwIBAgIUODJcoeFZM3REMxrFNwZrWyFifc0wCgYIKoZIzj0EAwIwLDEqMCgGA1UEAwwhVHVzc2xlVGFpbHMgVGVzdCBSb290IChub3QgQXBwbGUpMCAXDTI2MTIxNTEyMzgyMVoYDzIxMjYxMTIxMTIzODIxWjAsMSowKAYDVQQDDCFUdXNzbGVUYWlscyBUZXN0IFJvb3QgKG5vdCBBcHBsZSkwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAATRtI+1PBAaknvDfMPrT3rimDVuqUKWjhfZk6DVkdnAQfEshVzrG9cGEFSIc4Dfc1xDsBp+Oyn6FXEYQ0urNYhTo1MwUTAdBgNVHQ4EFgQUechEgyTYaD0Z7dNVbvbR19d8HiAwHwYDVR0jBBgwFoAUechEgyTYaD0Z7dNVbvbR19d8HiAwDwYDVR0TAQH/BAUwAwEB/zAKBggqhkjOPQQDAgNJADBGAiEAtEWFTMU1OZ+ZeQrNbOMQE6EWRfofPU2IwB1i9DMChocCIQDTQlMl1XtoJPP6xc/NJ1gWMA9wVCMS+ukOoTvulVtQSA==";
