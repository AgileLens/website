export async function sendContact(data: FormData, post = fetch): Promise<boolean> {
  try {
    const response = await post('https://formspree.io/f/xpznqkdl', {
      method: 'POST', body: data, headers: { Accept: 'application/json' },
    });
    return response.ok;
  } catch {
    return false;
  }
}

// MailerLite's embed invokes this named callback after the provider accepts the form.
export function bindNewsletter(
  host: { ml_webform_success_39575133?: () => void },
  success: () => void,
) {
  const previous = host.ml_webform_success_39575133;
  host.ml_webform_success_39575133 = success;
  return () => {
    if (host.ml_webform_success_39575133 !== success) return;
    if (previous) host.ml_webform_success_39575133 = previous;
    else delete host.ml_webform_success_39575133;
  };
}
