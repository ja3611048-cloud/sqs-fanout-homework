import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';

import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as subs from 'aws-cdk-lib/aws-sns-subscriptions';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as eventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';

export class SqsFanoutHomeworkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const inputBucket = new s3.Bucket(this, 'InputBucket');
    const outputBucket = new s3.Bucket(this, 'OutputBucket');

    const topic = new sns.Topic(this, 'ImageTopic');

    const thumbnailQueue = new sqs.Queue(this, 'ThumbnailQueue');
    const metadataQueue = new sqs.Queue(this, 'MetadataQueue');
    const recognitionQueue = new sqs.Queue(this, 'RecognitionQueue');

    topic.addSubscription(new subs.SqsSubscription(thumbnailQueue));
    topic.addSubscription(new subs.SqsSubscription(metadataQueue));
    topic.addSubscription(new subs.SqsSubscription(recognitionQueue));

  inputBucket.addEventNotification(
    s3.EventType.OBJECT_CREATED,
    new s3n.SnsDestination(topic)
   );

    const thumbnailLambda = new lambda.Function(this, 'ThumbnailLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'thumbnail.handler',
      code: lambda.Code.fromAsset('lib/Lambda'),
    });

    const metadataLambda = new lambda.Function(this, 'MetadataLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'metadata.handler',
      code: lambda.Code.fromAsset('lib/Lambda'),
    });

    const recognitionLambda = new lambda.Function(this, 'RecognitionLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'recognition.handler',
      code: lambda.Code.fromAsset('lib/Lambda'),
    });

    thumbnailLambda.addEventSource(new eventSources.SqsEventSource(thumbnailQueue));
    metadataLambda.addEventSource(new eventSources.SqsEventSource(metadataQueue));
    recognitionLambda.addEventSource(new eventSources.SqsEventSource(recognitionQueue));

    inputBucket.grantRead(thumbnailLambda);
    inputBucket.grantRead(metadataLambda);
    inputBucket.grantRead(recognitionLambda);

    outputBucket.grantWrite(thumbnailLambda);
    outputBucket.grantWrite(metadataLambda);
    outputBucket.grantWrite(recognitionLambda);
  }
}