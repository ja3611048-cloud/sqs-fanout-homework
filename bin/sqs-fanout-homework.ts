#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { SqsFanoutHomeworkStack } from '../lib/sqs-fanout-homework-stack';

const app = new cdk.App();

new SqsFanoutHomeworkStack(app, 'SqsFanoutHomeworkStack');