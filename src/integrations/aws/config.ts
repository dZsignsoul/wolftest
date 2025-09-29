// AWS Configuration
export interface AWSConfig {
  region: string;
  credentials?: {
    accessKeyId: string;
    secretAccessKey: string;
  };
  dynamodb: {
    endpoint?: string;
  };
}

// Check if AWS credentials are configured via environment variables
export const isAWSConfigured = !!(
  import.meta.env.VITE_AWS_ACCESS_KEY_ID && 
  import.meta.env.VITE_AWS_SECRET_ACCESS_KEY &&
  import.meta.env.VITE_AWS_REGION
);

export const AWS_CONFIG: AWSConfig = {
  region: import.meta.env.VITE_AWS_REGION || 'us-east-1',
  credentials: isAWSConfigured ? {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID!,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY!
  } : undefined,
  dynamodb: {
    endpoint: import.meta.env.VITE_DYNAMODB_ENDPOINT // Optional: for local DynamoDB
  }
};
