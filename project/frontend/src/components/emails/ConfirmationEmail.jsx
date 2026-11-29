import { Html, Head, Body, Container, Text, Heading, Tailwind } from '@react-email/components';

export default function ConfirmationEmail({ name = 'there' }) {
  return (
    <Html>
      <Head />
      <Tailwind>
        <Body className="font-sans bg-gray-100">
          <Container className="bg-white p-5 rounded-lg">
            <Heading>Hey {name},</Heading>
            <Text>Welcome to CPC!</Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}