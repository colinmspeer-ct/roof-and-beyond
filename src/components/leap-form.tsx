const formId = "lcf_itWlFvAzNw5SRVgFTZNHK24d";

export function LeapForm() {
  return (
    <>
      <div data-leap-form={formId} />
      <script async src="https://crew.leaptodigital.com/embed/v1/loader.js" />
      <noscript>
        <a href={`https://crew.leaptodigital.com/f/${formId}`}>Open our contact form</a>
      </noscript>
    </>
  );
}
