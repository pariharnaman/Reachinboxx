import client from '../config/elasticsearch';

export async function indexEmail(emailData: {
  id: string,
  to: string,
  subject: string,
  body: string,
  status: string,
  scheduledAt: string
}) {
  await client.index({
    index: 'emails',
    id: emailData.id,
    document: emailData,
  });
}

export async function searchEmails(query: string) {
  const result = await client.search({
    index: 'emails',
    query: {
      multi_match: {
        query,
        fields: ['to', 'subject', 'body'],
      },
    },
  });
  return result.hits.hits;
}
