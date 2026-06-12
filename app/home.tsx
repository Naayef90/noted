import { Redirect } from 'expo-router';

// Target for the widget deep link voicenotes://home — lands on the Main Notes Screen
export default function Home() {
  return <Redirect href="/" />;
}
