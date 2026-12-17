import { resourceFromAttributes } from '@opentelemetry/resources';
import config from 'config';

const appInsights = require('applicationinsights');

const cloudRole = 'juror-er-portal';

export class AppInsights {
  enable(): void {
    const connectionString = config.get<string>('secrets.juror.app-insights-connection-string');

    if (!connectionString) {
      return;
    }

    const applicationInsights = appInsights
      .setup(connectionString)
      .setAutoCollectConsole(true, true)
      .setSendLiveMetrics(true)
      .setAzureMonitorOptions({
        resource: resourceFromAttributes({
          'service.name': cloudRole,
        }),
      });

    applicationInsights.start();

    appInsights.defaultClient.trackTrace({
      message: 'App insights activated',
    });
  }
}
