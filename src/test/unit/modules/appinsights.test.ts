const mockStart = jest.fn();
const mockSetAzureMonitorOptions = jest.fn(() => ({ start: mockStart }));
const mockSetSendLiveMetrics = jest.fn(() => ({ setAzureMonitorOptions: mockSetAzureMonitorOptions }));
const mockSetAutoCollectConsole = jest.fn(() => ({ setSendLiveMetrics: mockSetSendLiveMetrics }));
const mockSetup = jest.fn(() => ({ setAutoCollectConsole: mockSetAutoCollectConsole }));
const mockResource = { attributes: { 'service.name': 'juror-er-portal' } };
const mockResourceFromAttributes = jest.fn(() => mockResource);

jest.mock('config', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));
jest.mock('@opentelemetry/resources', () => ({ resourceFromAttributes: mockResourceFromAttributes }));
jest.mock('applicationinsights', () => ({
  defaultClient: {
    trackTrace: jest.fn(),
  },
  setup: mockSetup,
}));

import config from 'config';

import { AppInsights } from '../../../main/modules/appinsights';

const appInsights = require('applicationinsights');

describe('AppInsights', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('does not initialise telemetry without a connection string', () => {
    jest.mocked(config.get).mockReturnValue(false);

    new AppInsights().enable();

    expect(mockSetup).not.toHaveBeenCalled();
  });

  test('configures OpenTelemetry before starting Application Insights', () => {
    jest.mocked(config.get).mockReturnValue('InstrumentationKey=test');
    mockStart.mockImplementation(() => {
      expect(mockSetAzureMonitorOptions).toHaveBeenCalledWith({ resource: mockResource });
    });

    new AppInsights().enable();

    expect(mockSetup).toHaveBeenCalledWith('InstrumentationKey=test');
    expect(mockSetAutoCollectConsole).toHaveBeenCalledWith(true, true);
    expect(mockSetSendLiveMetrics).toHaveBeenCalledWith(true);
    expect(mockResourceFromAttributes).toHaveBeenCalledWith({ 'service.name': 'juror-er-portal' });
    expect(mockSetAzureMonitorOptions).toHaveBeenCalledWith({ resource: mockResource });
    expect(mockStart).toHaveBeenCalled();
    expect(appInsights.defaultClient.trackTrace).toHaveBeenCalledWith({ message: 'App insights activated' });
  });
});
