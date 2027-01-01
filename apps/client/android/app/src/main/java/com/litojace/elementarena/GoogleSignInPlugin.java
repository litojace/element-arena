package com.litojace.elementarena;

import android.os.CancellationSignal;
import androidx.core.content.ContextCompat;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

/**
 * Sign in with Google (docs/android-app.md, "Signing in"): Android's account
 * sheet through Credential Manager.
 *
 * JavaScript calls GoogleSignIn.authorize({ clientId, nonce }) from
 * apps/client/src/native-app/google-sign-in.ts, with Google's Web client ID
 * and the SHA-256 of a nonce. It resolves with Google's identity token,
 * which Supabase checks. A closed sheet rejects with the code "cancelled".
 * The token is never logged.
 */
@CapacitorPlugin(name = "GoogleSignIn")
public class GoogleSignInPlugin extends Plugin {

    @PluginMethod
    public void authorize(PluginCall call) {
        String clientId = call.getString("clientId", "");
        String nonce = call.getString("nonce", "");
        if (clientId.isEmpty() || nonce.isEmpty()) {
            call.reject("Google sign-in needs a clientId and a nonce", "invalid");
            return;
        }
        GetCredentialRequest request = new GetCredentialRequest.Builder()
            .addCredentialOption(new GetSignInWithGoogleOption.Builder(clientId).setNonce(nonce).build())
            .build();
        CredentialManager.create(getContext()).getCredentialAsync(
            getActivity(),
            request,
            new CancellationSignal(),
            ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse response) {
                    answer(call, response.getCredential());
                }

                @Override
                public void onError(GetCredentialException error) {
                    boolean cancelled = error instanceof GetCredentialCancellationException;
                    call.reject("Google sign-in: " + error.getType(), cancelled ? "cancelled" : "failed", error);
                }
            }
        );
    }

    private static void answer(PluginCall call, Credential credential) {
        if (
            !(credential instanceof CustomCredential) ||
            !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())
        ) {
            call.reject("Google sign-in: unexpected credential " + credential.getType(), "failed");
            return;
        }
        try {
            JSObject result = new JSObject();
            result.put("identityToken", GoogleIdTokenCredential.createFrom(credential.getData()).getIdToken());
            call.resolve(result);
        } catch (RuntimeException error) {
            call.reject("Google sign-in: unreadable credential", "failed", error);
        }
    }
}
